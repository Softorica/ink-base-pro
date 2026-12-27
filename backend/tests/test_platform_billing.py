from datetime import timedelta
from decimal import Decimal

from django.utils import timezone

from apps.audit.models import AuditEvent
from apps.platform.models import StudioSubscription, SubscriptionInvoice, SubscriptionPlan
from apps.tenancy.models import Branch, Organization
from tests.conftest import create_user, login
from tests.test_platform import create_super_admin, platform_login


BILLING_PATHS = (
    "/api/v1/platform/subscriptions/",
    "/api/v1/platform/plans/",
    "/api/v1/platform/subscriptions/records/",
    "/api/v1/platform/billing/invoices/",
)


def create_studio(owner, name="Billing Studio"):
    return Organization.objects.create(
        owner_type=Organization.OwnerType.BUSINESS,
        legal_name=f"{name} LLC",
        display_name=name,
        created_by=owner,
        status=Organization.Status.ACTIVE,
    )


def create_plan(**overrides):
    values = {
        "code": "studio-month",
        "name": "Studio Monthly",
        "billing_interval": SubscriptionPlan.Interval.MONTH,
        "amount": Decimal("49.00"),
        "branch_limit": 2,
    }
    values.update(overrides)
    return SubscriptionPlan.objects.create(**values)


def test_unauthenticated_billing_apis_return_401(csrf_client):
    for path in BILLING_PATHS:
        response = csrf_client.get(path)
        assert response.status_code == 401
    create = csrf_client.post(
        "/api/v1/platform/plans/",
        {
            "code": "blocked",
            "name": "Blocked",
            "billingInterval": "month",
            "amount": "10.00",
            "reason": "Should fail",
        },
        format="json",
    )
    assert create.status_code == 401


def test_studio_user_cannot_access_platform_billing_apis(csrf_client):
    owner = create_user(email="billing-owner@example.com")
    login(csrf_client, owner.email)
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    for path in BILLING_PATHS:
        response = csrf_client.get(path)
        assert response.status_code == 403
    denied = csrf_client.post(
        "/api/v1/platform/subscriptions/records/",
        {
            "organizationId": "00000000-0000-0000-0000-000000000001",
            "planId": "00000000-0000-0000-0000-000000000002",
            "trialEndsAt": (timezone.now() + timedelta(days=14)).isoformat(),
            "reason": "Should fail",
        },
        format="json",
    )
    assert denied.status_code == 403


def test_super_admin_can_manage_local_plans_and_trials(csrf_client):
    owner = create_user(email="trial-owner@example.com")
    studio = create_studio(owner, "Trial Studio")
    admin = create_super_admin(email="billing-admin@example.com")
    assert platform_login(csrf_client, admin.email).status_code == 200
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)

    overview = csrf_client.get("/api/v1/platform/subscriptions/")
    assert overview.status_code == 200
    assert overview.data["data"]["available"] is True
    assert overview.data["data"]["stripeConfigured"] is False
    assert overview.data["data"]["plans"] == []
    assert overview.data["data"]["invoices"] == []

    created = csrf_client.post(
        "/api/v1/platform/plans/",
        {
            "code": "studio-month",
            "name": "Studio Monthly",
            "description": "Local catalog draft",
            "billingInterval": "month",
            "amount": "49.00",
            "branchLimit": 2,
            "reason": "Draft catalog for admin review",
        },
        format="json",
    )
    assert created.status_code == 201
    plan_id = created.data["data"]["id"]
    assert created.data["data"]["amount"] == "49.00"
    assert AuditEvent.objects.filter(action="platform.plan.created", actor=admin).exists()

    trial = csrf_client.post(
        "/api/v1/platform/subscriptions/records/",
        {
            "organizationId": str(studio.id),
            "planId": plan_id,
            "trialEndsAt": (timezone.now() + timedelta(days=14)).isoformat(),
            "billingEmail": "billing@trialstudio.example",
            "reason": "Start unpaid local trial",
        },
        format="json",
    )
    assert trial.status_code == 201
    assert trial.data["data"]["status"] == "trial"
    assert trial.data["data"]["provider"] == "none"
    subscription_id = trial.data["data"]["id"]
    assert AuditEvent.objects.filter(action="platform.subscription.trial_started", organization_id=studio.id).exists()

    duplicate = csrf_client.post(
        "/api/v1/platform/subscriptions/records/",
        {
            "organizationId": str(studio.id),
            "planId": plan_id,
            "trialEndsAt": (timezone.now() + timedelta(days=7)).isoformat(),
            "reason": "Duplicate trial",
        },
        format="json",
    )
    assert duplicate.status_code == 422

    detail = csrf_client.get(f"/api/v1/platform/subscriptions/records/{subscription_id}/")
    assert detail.status_code == 200
    assert detail.data["data"]["studioName"] == "Trial Studio"
    assert "providerSubscriptionId" not in detail.data["data"]
    assert "clientId" not in detail.data["data"]
    assert detail.data["data"]["invoices"] == []

    studio_detail = csrf_client.get(f"/api/v1/platform/studios/{studio.id}/")
    assert studio_detail.data["data"]["plan"]["available"] is True
    assert studio_detail.data["data"]["plan"]["status"] == "trial"


def test_invalid_subscription_transitions_and_stripe_activation_are_rejected(csrf_client):
    owner = create_user(email="lifecycle-owner@example.com")
    studio = create_studio(owner, "Lifecycle Studio")
    plan = create_plan()
    admin = create_super_admin(email="lifecycle-admin@example.com")
    assert platform_login(csrf_client, admin.email).status_code == 200
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)

    started = csrf_client.post(
        "/api/v1/platform/subscriptions/records/",
        {
            "organizationId": str(studio.id),
            "planId": str(plan.id),
            "trialEndsAt": (timezone.now() + timedelta(days=10)).isoformat(),
            "reason": "Lifecycle trial",
        },
        format="json",
    )
    subscription_id = started.data["data"]["id"]

    activate = csrf_client.post(
        f"/api/v1/platform/subscriptions/records/{subscription_id}/status/",
        {"status": "active", "reason": "Pretend payment succeeded"},
        format="json",
    )
    assert activate.status_code == 409
    assert activate.data["error"]["code"] == "BILLING_UNAVAILABLE"

    past_due = csrf_client.post(
        f"/api/v1/platform/subscriptions/records/{subscription_id}/status/",
        {"status": "past_due", "reason": "Pretend failed charge"},
        format="json",
    )
    assert past_due.status_code == 409

    cancelled = csrf_client.post(
        f"/api/v1/platform/subscriptions/records/{subscription_id}/status/",
        {"status": "cancelled", "reason": "Studio asked to stop"},
        format="json",
    )
    assert cancelled.status_code == 200
    assert cancelled.data["data"]["status"] == "cancelled"
    assert AuditEvent.objects.filter(action="platform.subscription.cancelled", organization_id=studio.id).exists()

    reopen = csrf_client.post(
        f"/api/v1/platform/subscriptions/records/{subscription_id}/status/",
        {"status": "trial", "reason": "Cannot reopen"},
        format="json",
    )
    assert reopen.status_code == 422
    expire_cancelled = csrf_client.post(
        f"/api/v1/platform/subscriptions/records/{subscription_id}/status/",
        {"status": "expired", "reason": "Cannot expire cancelled"},
        format="json",
    )
    assert expire_cancelled.status_code == 422


def test_trial_plan_change_respects_branch_quota(csrf_client):
    owner = create_user(email="quota-owner@example.com")
    studio = create_studio(owner, "Quota Studio")
    Branch.objects.create(organization=studio, name="Main", timezone="America/New_York")
    Branch.objects.create(organization=studio, name="Second", timezone="America/Chicago")
    Branch.objects.create(organization=studio, name="Third", timezone="America/Denver")
    wide = create_plan(code="wide", name="Wide", branch_limit=5)
    narrow = create_plan(code="narrow", name="Narrow", branch_limit=1)
    admin = create_super_admin(email="quota-admin@example.com")
    assert platform_login(csrf_client, admin.email).status_code == 200
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)

    blocked = csrf_client.post(
        "/api/v1/platform/subscriptions/records/",
        {
            "organizationId": str(studio.id),
            "planId": str(narrow.id),
            "trialEndsAt": (timezone.now() + timedelta(days=7)).isoformat(),
            "reason": "Too many branches",
        },
        format="json",
    )
    assert blocked.status_code == 422

    started = csrf_client.post(
        "/api/v1/platform/subscriptions/records/",
        {
            "organizationId": str(studio.id),
            "planId": str(wide.id),
            "trialEndsAt": (timezone.now() + timedelta(days=7)).isoformat(),
            "reason": "Fits quota",
        },
        format="json",
    )
    assert started.status_code == 201
    subscription_id = started.data["data"]["id"]
    downgrade = csrf_client.post(
        f"/api/v1/platform/subscriptions/records/{subscription_id}/plan/",
        {"planId": str(narrow.id), "reason": "Downgrade beyond quota"},
        format="json",
    )
    assert downgrade.status_code == 422


def test_due_trials_expire_without_creating_invoices(csrf_client):
    owner = create_user(email="expire-owner@example.com")
    studio = create_studio(owner, "Expire Studio")
    plan = create_plan(code="expire-plan", name="Expire Plan")
    subscription = StudioSubscription.objects.create(
        organization=studio,
        plan=plan,
        status=StudioSubscription.Status.TRIAL,
        trial_ends_at=timezone.now() - timedelta(hours=1),
        provider="none",
    )
    admin = create_super_admin(email="expire-admin@example.com")
    assert platform_login(csrf_client, admin.email).status_code == 200
    listing = csrf_client.get("/api/v1/platform/subscriptions/records/?status=expired")
    assert listing.status_code == 200
    assert listing.data["pagination"]["total"] == 1
    subscription.refresh_from_db()
    assert subscription.status == StudioSubscription.Status.EXPIRED
    assert SubscriptionInvoice.objects.count() == 0
    assert AuditEvent.objects.filter(action="platform.subscription.expired", organization_id=studio.id).exists()


def test_platform_invoices_do_not_expose_studio_customer_payments(csrf_client):
    owner = create_user(email="invoice-owner@example.com")
    studio = create_studio(owner, "Invoice Studio")
    plan = create_plan(code="invoice-plan", name="Invoice Plan")
    subscription = StudioSubscription.objects.create(
        organization=studio,
        plan=plan,
        status=StudioSubscription.Status.TRIAL,
        trial_ends_at=timezone.now() + timedelta(days=5),
        provider="none",
    )
    SubscriptionInvoice.objects.create(
        subscription=subscription,
        organization=studio,
        number="PLT-1001",
        amount=Decimal("49.00"),
        status=SubscriptionInvoice.Status.OPEN,
        issued_at=timezone.now(),
        provider_invoice_id="in_should_not_leak",
    )
    admin = create_super_admin(email="invoice-admin@example.com")
    assert platform_login(csrf_client, admin.email).status_code == 200
    invoices = csrf_client.get("/api/v1/platform/billing/invoices/")
    assert invoices.status_code == 200
    record = invoices.data["data"][0]
    assert record["number"] == "PLT-1001"
    assert record["status"] == "open"
    for forbidden in (
        "clientId",
        "tender",
        "paymentId",
        "card",
        "providerInvoiceId",
        "provider_invoice_id",
        "stripeCustomerId",
    ):
        assert forbidden not in record
    overview = csrf_client.get("/api/v1/platform/subscriptions/")
    assert overview.data["data"]["invoices"][0]["number"] == "PLT-1001"
    dashboard = csrf_client.get("/api/v1/platform/dashboard/")
    assert dashboard.status_code == 200
    assert dashboard.data["data"]["subscriptions"]["total"] == 1
    studios = csrf_client.get("/api/v1/platform/studios/?q=Invoice")
    assert studios.status_code == 200
    assert studios.data["data"][0]["displayName"] == "Invoice Studio"
