from django.conf import settings
from django.db import transaction
from django.db.models import Count, Q
from django.utils import timezone
from rest_framework import status

from apps.audit.models import AuditEvent
from apps.audit.services import record_event
from apps.common.exceptions import ApiError
from apps.identity.models import User
from apps.platform import billing, flags, incidents, support
from apps.platform.models import StudioSubscription
from apps.tenancy.models import Branch, Organization, OrganizationMembership


SUBSCRIPTION_UNAVAILABLE = (
    "Subscription billing is not connected yet. No plan or subscription records exist in this environment."
)
PLAN_UNAVAILABLE = "Plan catalog and entitlements are not connected yet. No plan records exist in this environment."
PAYMENT_HEALTH_UNAVAILABLE = (
    "Payment health is unavailable until Stripe Billing and Connect records exist."
)


def serialize_studio(organization, include_detail=False):
    payload = {
        "id": str(organization.id),
        "type": organization.owner_type,
        "legalName": organization.legal_name,
        "displayName": organization.display_name,
        "status": organization.status,
        "statusReason": organization.status_reason,
        "statusChangedAt": (
            organization.status_changed_at.isoformat().replace("+00:00", "Z")
            if organization.status_changed_at
            else None
        ),
        "createdAt": organization.created_at.isoformat().replace("+00:00", "Z"),
        "createdByEmail": organization.created_by.email if organization.created_by_id else None,
    }
    if include_detail:
        payload["memberCount"] = organization.memberships.filter(status=OrganizationMembership.Status.ACTIVE).count()
        payload["branchCount"] = organization.branches.count()
        payload["branches"] = [
            {
                "id": str(branch.id),
                "name": branch.name,
                "timezone": branch.timezone,
                "isActive": branch.is_active,
            }
            for branch in organization.branches.order_by("name")
        ]
        payload["members"] = [
            {
                "id": str(membership.id),
                "userId": str(membership.user_id),
                "email": membership.user.email,
                "name": membership.user.full_name,
                "role": membership.role,
                "status": membership.status,
            }
            for membership in organization.memberships.select_related("user").order_by("user__email")
        ]
        payload["statusHistory"] = [
            serialize_activity(event)
            for event in AuditEvent.objects.select_related("actor").filter(
                organization_id=organization.id,
                action__startswith="platform.studio.",
            )[:10]
        ]
        subscription = StudioSubscription.objects.select_related("plan").filter(organization=organization).first()
        if subscription is None:
            payload["plan"] = {"available": False, "message": "No subscription record exists for this studio."}
        else:
            payload["plan"] = {
                "available": True,
                "subscriptionId": str(subscription.id),
                "planName": subscription.plan.name,
                "status": subscription.status,
                "trialEndsAt": billing._iso(subscription.trial_ends_at),
            }
        flags = list(support.list_flags(organization_id=organization.id, active_only=True))
        payload["support"] = {
            "available": True,
            "message": support.SUPPORT_AVAILABLE,
            "flags": [support.serialize_flag(flag) for flag in flags],
        }
    return payload


def serialize_activity(event):
    return {
        "id": str(event.id),
        "action": event.action,
        "actorEmail": event.actor.email if event.actor_id else None,
        "organizationId": str(event.organization_id) if event.organization_id else None,
        "metadata": event.metadata,
        "createdAt": event.created_at.isoformat().replace("+00:00", "Z"),
    }


def dashboard_summary():
    studios = Organization.objects.all()
    studios_by_status = {
        "setup_pending": studios.filter(status=Organization.Status.SETUP_PENDING).count(),
        "active": studios.filter(status=Organization.Status.ACTIVE).count(),
        "suspended": studios.filter(status=Organization.Status.SUSPENDED).count(),
    }
    overview = billing.subscription_overview()
    support_summary = support.support_overview()
    recent_studios = [
        {
            "id": str(organization.id),
            "displayName": organization.display_name,
            "type": organization.owner_type,
            "status": organization.status,
            "createdAt": organization.created_at.isoformat().replace("+00:00", "Z"),
            "createdByEmail": organization.created_by.email if organization.created_by_id else None,
        }
        for organization in Organization.objects.select_related("created_by").order_by("-created_at")[:8]
    ]
    return {
        "totalStudios": studios.count(),
        "activeStudios": studios_by_status["active"],
        "suspendedStudios": studios_by_status["suspended"],
        "setupPendingStudios": studios_by_status["setup_pending"],
        "totalUsers": User.objects.count(),
        "verifiedUsers": User.objects.filter(email_verified_at__isnull=False).count(),
        "totalBranches": Branch.objects.count(),
        "studiosByStatus": studios_by_status,
        "recentStudios": recent_studios,
        "subscriptions": {
            "available": True,
            "stripeConfigured": overview["stripeConfigured"],
            "message": overview["message"],
            "total": overview["counts"]["total"],
            "counts": overview["counts"],
        },
        "plans": {
            "available": True,
            "message": billing.PLAN_CATALOG_NOTE,
            "total": len(overview["plans"]),
        },
        "incidents": {
            "available": True,
            "message": incidents.INCIDENT_MESSAGE,
            "open": incidents.incident_overview()["open"],
            "criticalOpen": incidents.incident_overview()["criticalOpen"],
        },
        "supportFlags": {
            "available": True,
            "message": support.SUPPORT_AVAILABLE,
            "active": support_summary["activeFlags"],
            "openTickets": support_summary["openTickets"],
        },
        "paymentHealth": {
            "available": False,
            "message": PAYMENT_HEALTH_UNAVAILABLE,
        },
        "recentActivity": [
            serialize_activity(event)
            for event in AuditEvent.objects.select_related("actor")[:10]
        ],
    }


def list_studios(*, query="", status_filter=""):
    studios = Organization.objects.select_related("created_by").order_by("-created_at")
    if query:
        studios = studios.filter(Q(display_name__icontains=query) | Q(legal_name__icontains=query))
    if status_filter:
        studios = studios.filter(status=status_filter)
    return studios


def get_studio(studio_id):
    organization = Organization.objects.select_related("created_by").filter(id=studio_id).first()
    if organization is None:
        raise ApiError("NOT_FOUND", "Studio not found.", status.HTTP_404_NOT_FOUND)
    return organization


def change_studio_status(*, studio_id, new_status, reason, actor, request):
    organization = get_studio(studio_id)
    if organization.status == new_status:
        raise ApiError("VALIDATION_ERROR", "The studio is already in that status.", status.HTTP_422_UNPROCESSABLE_ENTITY)
    if new_status == Organization.Status.ACTIVE and organization.status not in {
        Organization.Status.SETUP_PENDING,
        Organization.Status.SUSPENDED,
        Organization.Status.ACTIVE,
    }:
        raise ApiError("VALIDATION_ERROR", "This studio cannot be activated.", status.HTTP_422_UNPROCESSABLE_ENTITY)
    if new_status == Organization.Status.SUSPENDED and organization.status == Organization.Status.SUSPENDED:
        raise ApiError("VALIDATION_ERROR", "The studio is already suspended.", status.HTTP_422_UNPROCESSABLE_ENTITY)

    previous = organization.status
    with transaction.atomic():
        organization.status = new_status
        organization.status_reason = reason
        organization.status_changed_at = timezone.now()
        organization.save(update_fields=["status", "status_reason", "status_changed_at", "updated_at"])
        action = "platform.studio.suspended" if new_status == Organization.Status.SUSPENDED else "platform.studio.activated"
        if previous == Organization.Status.SUSPENDED and new_status == Organization.Status.ACTIVE:
            action = "platform.studio.reactivated"
        record_event(
            action=action,
            request=request,
            actor=actor,
            organization_id=organization.id,
            metadata={"reason": reason, "previousStatus": previous, "status": new_status},
        )
    return serialize_studio(organization, include_detail=True)


def subscription_overview():
    return billing.subscription_overview()


def platform_settings():
    return {
        "sessionCookieAgeSeconds": settings.SESSION_COOKIE_AGE,
        "rememberMeSessionAgeSeconds": settings.REMEMBER_ME_SESSION_AGE,
        "emailVerificationTtlHours": settings.EMAIL_VERIFICATION_TTL_HOURS,
        "passwordResetTtlHours": settings.PASSWORD_RESET_TTL_HOURS,
        "mfaChallengeTtlSeconds": settings.MFA_CHALLENGE_TTL_SECONDS,
        "mfaEnrollmentTtlSeconds": settings.MFA_ENROLLMENT_TTL_SECONDS,
        "passwordMinLength": 12,
        "oauthEnabled": False,
        "featureFlagsAvailable": True,
        "featureFlagsMessage": flags.FLAGS_MESSAGE,
        "featureFlagsEnabled": flags.list_flags()["enabledCount"],
    }


def platform_reports():
    studio_counts = {
        row["status"]: row["total"]
        for row in Organization.objects.values("status").annotate(total=Count("id"))
    }
    return {
        "studiosByStatus": {
            "setup_pending": studio_counts.get(Organization.Status.SETUP_PENDING, 0),
            "active": studio_counts.get(Organization.Status.ACTIVE, 0),
            "suspended": studio_counts.get(Organization.Status.SUSPENDED, 0),
        },
        "totalStudios": Organization.objects.count(),
        "totalUsers": User.objects.count(),
        "verifiedUsers": User.objects.filter(email_verified_at__isnull=False).count(),
        "superAdmins": User.objects.filter(platform_role=User.PlatformRole.SUPER_ADMIN).count(),
        "totalBranches": Branch.objects.count(),
        "subscriptions": {
            "available": True,
            "stripeConfigured": billing.stripe_configured(),
            "message": billing.billing_status_message(),
            "counts": billing.subscription_overview()["counts"],
        },
        "support": support.support_overview(),
        "incidents": {
            "available": True,
            "open": incidents.incident_overview()["open"],
            "criticalOpen": incidents.incident_overview()["criticalOpen"],
        },
        "featureFlags": {
            "available": True,
            "enabled": flags.list_flags()["enabledCount"],
        },
        "recentAdminActions": [
            serialize_activity(event)
            for event in AuditEvent.objects.select_related("actor").filter(action__startswith="platform.")[:20]
        ],
    }
