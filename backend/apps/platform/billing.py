import os

from django.db import transaction
from django.db.models import Count, Q
from django.utils import timezone
from django.utils.dateparse import parse_datetime
from rest_framework import status

from apps.audit.models import AuditEvent
from apps.audit.services import record_event
from apps.common.exceptions import ApiError
from apps.platform.models import StudioSubscription, SubscriptionInvoice, SubscriptionPlan
from apps.tenancy.models import Organization

STRIPE_UNAVAILABLE = (
    "Stripe Billing is not configured. Successful payments, paid invoices, and active paid subscriptions cannot be recorded."
)
PLAN_CATALOG_NOTE = (
    "Plan prices and trial packaging are still an open commercial decision. Catalog records are local only and are not Stripe products."
)
INVOICE_UNAVAILABLE = (
    "No platform invoices exist. Stripe Billing is not configured, so paid invoices are not created."
)

ADMIN_TRANSITIONS = {
    StudioSubscription.Status.TRIAL: {StudioSubscription.Status.CANCELLED, StudioSubscription.Status.EXPIRED},
    StudioSubscription.Status.ACTIVE: {StudioSubscription.Status.CANCELLED},
    StudioSubscription.Status.PAST_DUE: {StudioSubscription.Status.CANCELLED},
    StudioSubscription.Status.CANCELLED: set(),
    StudioSubscription.Status.EXPIRED: set(),
}

PROVIDER_ONLY_STATUSES = {
    StudioSubscription.Status.ACTIVE,
    StudioSubscription.Status.PAST_DUE,
}


def stripe_configured():
    # Credentials alone are not enough. This module does not implement Stripe Billing,
    # checkout, webhooks, or paid activation, so payments are never simulated.
    return False


def stripe_credentials_present():
    return bool(os.getenv("STRIPE_SECRET_KEY") or os.getenv("STRIPE_BILLING_WEBHOOK_SECRET"))


def billing_status_message():
    if stripe_credentials_present():
        return (
            "Stripe credentials are present, but Stripe Billing checkout, webhooks, and paid activation "
            "are not implemented. Successful payments cannot be recorded."
        )
    return STRIPE_UNAVAILABLE


def serialize_plan(plan):
    return {
        "id": str(plan.id),
        "code": plan.code,
        "name": plan.name,
        "description": plan.description,
        "billingInterval": plan.billing_interval,
        "amount": f"{plan.amount:.2f}",
        "currency": plan.currency,
        "branchLimit": plan.branch_limit,
        "isActive": plan.is_active,
        "createdAt": plan.created_at.isoformat().replace("+00:00", "Z"),
    }


def serialize_subscription(subscription, include_detail=False):
    payload = {
        "id": str(subscription.id),
        "organizationId": str(subscription.organization_id),
        "studioName": subscription.organization.display_name,
        "planId": str(subscription.plan_id),
        "planName": subscription.plan.name,
        "planCode": subscription.plan.code,
        "status": subscription.status,
        "billingEmail": subscription.billing_email,
        "trialEndsAt": _iso(subscription.trial_ends_at),
        "currentPeriodEnd": _iso(subscription.current_period_end),
        "cancelledAt": _iso(subscription.cancelled_at),
        "statusReason": subscription.status_reason,
        "provider": subscription.provider,
        "createdAt": _iso(subscription.created_at),
    }
    if include_detail:
        payload["invoices"] = [serialize_invoice(invoice) for invoice in subscription.invoices.all()]
        payload["statusHistory"] = [
            {
                "id": str(event.id),
                "action": event.action,
                "actorEmail": event.actor.email if event.actor_id else None,
                "reason": (event.metadata or {}).get("reason"),
                "createdAt": _iso(event.created_at),
            }
            for event in AuditEvent.objects.select_related("actor").filter(
                organization_id=subscription.organization_id,
                action__startswith="platform.subscription.",
            )[:10]
        ]
    return payload


def serialize_invoice(invoice):
    return {
        "id": str(invoice.id),
        "subscriptionId": str(invoice.subscription_id),
        "organizationId": str(invoice.organization_id),
        "studioName": invoice.organization.display_name,
        "number": invoice.number,
        "amount": f"{invoice.amount:.2f}",
        "currency": invoice.currency,
        "status": invoice.status,
        "issuedAt": _iso(invoice.issued_at),
        "paidAt": _iso(invoice.paid_at),
    }


def _iso(value):
    return value.isoformat().replace("+00:00", "Z") if value else None


def expire_due_trials():
    now = timezone.now()
    due = list(
        StudioSubscription.objects.select_related("organization").filter(
            status=StudioSubscription.Status.TRIAL,
            trial_ends_at__lte=now,
        )
    )
    for subscription in due:
        with transaction.atomic():
            locked = (
                StudioSubscription.objects.select_for_update()
                .filter(id=subscription.id, status=StudioSubscription.Status.TRIAL)
                .first()
            )
            if locked is None:
                continue
            locked.status = StudioSubscription.Status.EXPIRED
            locked.status_reason = "Trial end date passed."
            locked.save(update_fields=["status", "status_reason", "updated_at"])
            record_event(
                action="platform.subscription.expired",
                actor=None,
                organization_id=locked.organization_id,
                metadata={
                    "subscriptionId": str(locked.id),
                    "reason": "Trial end date passed.",
                    "previousStatus": StudioSubscription.Status.TRIAL,
                    "status": StudioSubscription.Status.EXPIRED,
                },
            )


def subscription_overview():
    expire_due_trials()
    counts = {
        row["status"]: row["total"]
        for row in StudioSubscription.objects.values("status").annotate(total=Count("id"))
    }
    return {
        "available": True,
        "stripeConfigured": stripe_configured(),
        "message": billing_status_message(),
        "planCatalogNote": PLAN_CATALOG_NOTE,
        "invoiceMessage": INVOICE_UNAVAILABLE if not SubscriptionInvoice.objects.exists() else "",
        "counts": {
            "trial": counts.get(StudioSubscription.Status.TRIAL, 0),
            "active": counts.get(StudioSubscription.Status.ACTIVE, 0),
            "past_due": counts.get(StudioSubscription.Status.PAST_DUE, 0),
            "cancelled": counts.get(StudioSubscription.Status.CANCELLED, 0),
            "expired": counts.get(StudioSubscription.Status.EXPIRED, 0),
            "total": StudioSubscription.objects.count(),
        },
        "plans": [serialize_plan(plan) for plan in SubscriptionPlan.objects.all()],
        "records": [
            serialize_subscription(item)
            for item in StudioSubscription.objects.select_related("organization", "plan").order_by("-created_at")[:8]
        ],
        "invoices": [
            serialize_invoice(invoice)
            for invoice in SubscriptionInvoice.objects.select_related("organization").order_by("-issued_at")[:8]
        ],
    }


def list_plans():
    return [serialize_plan(plan) for plan in SubscriptionPlan.objects.all()]


def create_plan(*, data, actor, request):
    if SubscriptionPlan.objects.filter(code=data["code"]).exists():
        raise ApiError("VALIDATION_ERROR", "A plan with that code already exists.", status.HTTP_422_UNPROCESSABLE_ENTITY)
    plan = SubscriptionPlan.objects.create(
        code=data["code"],
        name=data["name"],
        description=data.get("description") or "",
        billing_interval=data["billingInterval"],
        amount=data["amount"],
        currency="USD",
        branch_limit=data.get("branchLimit"),
        is_active=data.get("isActive", True),
    )
    record_event(
        action="platform.plan.created",
        request=request,
        actor=actor,
        metadata={"planId": str(plan.id), "code": plan.code, "reason": data["reason"]},
    )
    return serialize_plan(plan)


def update_plan(*, plan_id, data, actor, request):
    plan = SubscriptionPlan.objects.filter(id=plan_id).first()
    if plan is None:
        raise ApiError("NOT_FOUND", "Plan not found.", status.HTTP_404_NOT_FOUND)
    for field, attr in (
        ("name", "name"),
        ("description", "description"),
        ("billingInterval", "billing_interval"),
        ("amount", "amount"),
        ("branchLimit", "branch_limit"),
        ("isActive", "is_active"),
    ):
        if field in data:
            setattr(plan, attr, data[field])
    plan.save()
    record_event(
        action="platform.plan.updated",
        request=request,
        actor=actor,
        metadata={"planId": str(plan.id), "code": plan.code, "reason": data["reason"]},
    )
    return serialize_plan(plan)


def list_subscriptions(*, query="", status_filter=""):
    expire_due_trials()
    records = StudioSubscription.objects.select_related("organization", "plan").order_by("-created_at")
    if query:
        records = records.filter(
            Q(organization__display_name__icontains=query) | Q(plan__name__icontains=query) | Q(billing_email__icontains=query)
        )
    if status_filter:
        records = records.filter(status=status_filter)
    return records


def get_subscription(subscription_id):
    expire_due_trials()
    subscription = (
        StudioSubscription.objects.select_related("organization", "plan")
        .prefetch_related("invoices")
        .filter(id=subscription_id)
        .first()
    )
    if subscription is None:
        raise ApiError("NOT_FOUND", "Subscription not found.", status.HTTP_404_NOT_FOUND)
    return subscription


def start_trial(*, organization_id, plan_id, trial_ends_at, billing_email, reason, actor, request):
    organization = Organization.objects.filter(id=organization_id).first()
    if organization is None:
        raise ApiError("NOT_FOUND", "Studio not found.", status.HTTP_404_NOT_FOUND)
    if StudioSubscription.objects.filter(organization=organization).exists():
        raise ApiError("VALIDATION_ERROR", "This studio already has a subscription record.", status.HTTP_422_UNPROCESSABLE_ENTITY)
    plan = SubscriptionPlan.objects.filter(id=plan_id, is_active=True).first()
    if plan is None:
        raise ApiError("VALIDATION_ERROR", "Select an active plan.", status.HTTP_422_UNPROCESSABLE_ENTITY)
    if plan.branch_limit is not None and organization.branches.count() > plan.branch_limit:
        raise ApiError(
            "VALIDATION_ERROR",
            "This plan's branch limit is below the studio's current branch count.",
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            {"planId": ["Choose a plan that covers the studio's current branches."]},
        )
    ends_at = parse_datetime(trial_ends_at) if isinstance(trial_ends_at, str) else trial_ends_at
    if ends_at is None:
        raise ApiError("VALIDATION_ERROR", "Enter a valid trial end date.", status.HTTP_422_UNPROCESSABLE_ENTITY, {"trialEndsAt": ["Enter a valid trial end date."]})
    if timezone.is_naive(ends_at):
        ends_at = timezone.make_aware(ends_at, timezone.get_current_timezone())
    if ends_at <= timezone.now():
        raise ApiError("VALIDATION_ERROR", "The trial end must be in the future.", status.HTTP_422_UNPROCESSABLE_ENTITY)

    with transaction.atomic():
        subscription = StudioSubscription.objects.create(
            organization=organization,
            plan=plan,
            status=StudioSubscription.Status.TRIAL,
            billing_email=billing_email or "",
            trial_ends_at=ends_at,
            status_reason=reason,
            provider="none",
        )
        record_event(
            action="platform.subscription.trial_started",
            request=request,
            actor=actor,
            organization_id=organization.id,
            metadata={"subscriptionId": str(subscription.id), "planId": str(plan.id), "reason": reason},
        )
    return serialize_subscription(subscription, include_detail=True)


def change_subscription_status(*, subscription_id, new_status, reason, actor, request):
    subscription = get_subscription(subscription_id)
    if new_status in PROVIDER_ONLY_STATUSES:
        raise ApiError(
            "BILLING_UNAVAILABLE",
            billing_status_message(),
            status.HTTP_409_CONFLICT,
        )
    if subscription.status == new_status:
        raise ApiError("VALIDATION_ERROR", "The subscription is already in that status.", status.HTTP_422_UNPROCESSABLE_ENTITY)
    allowed = ADMIN_TRANSITIONS.get(subscription.status, set())
    if new_status not in allowed:
        raise ApiError(
            "VALIDATION_ERROR",
            "This subscription status change is not allowed.",
            status.HTTP_422_UNPROCESSABLE_ENTITY,
        )
    if new_status == StudioSubscription.Status.EXPIRED and subscription.status != StudioSubscription.Status.TRIAL:
        raise ApiError("VALIDATION_ERROR", "Only a trial can be marked expired.", status.HTTP_422_UNPROCESSABLE_ENTITY)

    previous = subscription.status
    with transaction.atomic():
        subscription.status = new_status
        subscription.status_reason = reason
        if new_status == StudioSubscription.Status.CANCELLED:
            subscription.cancelled_at = timezone.now()
        subscription.save(update_fields=["status", "status_reason", "cancelled_at", "updated_at"])
        action = (
            "platform.subscription.cancelled"
            if new_status == StudioSubscription.Status.CANCELLED
            else "platform.subscription.expired"
        )
        record_event(
            action=action,
            request=request,
            actor=actor,
            organization_id=subscription.organization_id,
            metadata={
                "subscriptionId": str(subscription.id),
                "reason": reason,
                "previousStatus": previous,
                "status": new_status,
            },
        )
    return serialize_subscription(subscription, include_detail=True)


def change_trial_plan(*, subscription_id, plan_id, reason, actor, request):
    subscription = get_subscription(subscription_id)
    if subscription.status != StudioSubscription.Status.TRIAL:
        raise ApiError(
            "VALIDATION_ERROR",
            "Plan changes are only available for a local trial until Stripe Billing is connected.",
            status.HTTP_422_UNPROCESSABLE_ENTITY,
        )
    plan = SubscriptionPlan.objects.filter(id=plan_id, is_active=True).first()
    if plan is None:
        raise ApiError("VALIDATION_ERROR", "Select an active plan.", status.HTTP_422_UNPROCESSABLE_ENTITY)
    if plan.id == subscription.plan_id:
        raise ApiError("VALIDATION_ERROR", "The subscription is already on that plan.", status.HTTP_422_UNPROCESSABLE_ENTITY)
    if plan.branch_limit is not None and subscription.organization.branches.count() > plan.branch_limit:
        raise ApiError(
            "VALIDATION_ERROR",
            "This plan's branch limit is below the studio's current branch count.",
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            {"planId": ["Choose a plan that covers the studio's current branches."]},
        )
    previous_plan_id = subscription.plan_id
    with transaction.atomic():
        subscription.plan = plan
        subscription.status_reason = reason
        subscription.save(update_fields=["plan", "status_reason", "updated_at"])
        record_event(
            action="platform.subscription.plan_changed",
            request=request,
            actor=actor,
            organization_id=subscription.organization_id,
            metadata={
                "subscriptionId": str(subscription.id),
                "reason": reason,
                "previousPlanId": str(previous_plan_id),
                "planId": str(plan.id),
            },
        )
    return serialize_subscription(get_subscription(subscription.id), include_detail=True)


def list_invoices():
    return SubscriptionInvoice.objects.select_related("organization", "subscription").order_by("-issued_at")
