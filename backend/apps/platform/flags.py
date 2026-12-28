from django.db import transaction
from rest_framework import status

from apps.audit.services import record_event
from apps.common.exceptions import ApiError
from apps.platform.models import FeatureFlag

# Documented optional integrations only. Enabling a flag does not create provider credentials.
DOCUMENTED_FLAGS = (
    {
        "key": "oauth-google",
        "name": "Google sign-in",
        "description": "Optional Google identity provider. Remains unavailable until a real Google app is configured.",
    },
    {
        "key": "oauth-microsoft",
        "name": "Microsoft sign-in",
        "description": "Optional Microsoft identity provider. Remains unavailable until a real Microsoft app is configured.",
    },
    {
        "key": "oauth-facebook",
        "name": "Facebook sign-in",
        "description": "Optional Facebook identity provider. Remains unavailable until a real Facebook app is configured.",
    },
    {
        "key": "oauth-apple",
        "name": "Apple sign-in",
        "description": "Optional Apple identity provider. Remains unavailable until a real Apple app is configured.",
    },
    {
        "key": "stripe-billing",
        "name": "Stripe Billing",
        "description": "Platform subscription billing. Checkout and webhooks stay unavailable until Stripe Billing is implemented and configured.",
    },
    {
        "key": "stripe-connect",
        "name": "Stripe Connect",
        "description": "Studio payment onboarding. Connect accounts stay unavailable until Stripe Connect is implemented and configured.",
    },
    {
        "key": "custom-email-domain",
        "name": "Custom studio email domain",
        "description": "Optional verified studio sender domain. Platform email remains the default until DNS verification exists.",
    },
)

FLAGS_MESSAGE = (
    "Feature flags control documented optional integrations. Enabling a flag does not configure provider credentials or create live accounts."
)


def _iso(value):
    return value.isoformat().replace("+00:00", "Z") if value else None


def serialize_flag(flag):
    return {
        "id": str(flag.id),
        "key": flag.key,
        "name": flag.name,
        "description": flag.description,
        "enabled": flag.enabled,
        "updatedByEmail": flag.updated_by.email if flag.updated_by_id else None,
        "updatedReason": flag.updated_reason,
        "updatedAt": _iso(flag.updated_at),
    }


def ensure_documented_flags():
    for item in DOCUMENTED_FLAGS:
        FeatureFlag.objects.get_or_create(
            key=item["key"],
            defaults={
                "name": item["name"],
                "description": item["description"],
                "enabled": False,
            },
        )


def list_flags():
    ensure_documented_flags()
    return {
        "available": True,
        "message": FLAGS_MESSAGE,
        "flags": [serialize_flag(flag) for flag in FeatureFlag.objects.select_related("updated_by")],
        "enabledCount": FeatureFlag.objects.filter(enabled=True).count(),
    }


def update_flag(*, flag_id, enabled, reason, actor, request):
    ensure_documented_flags()
    flag = FeatureFlag.objects.select_related("updated_by").filter(id=flag_id).first()
    if flag is None:
        raise ApiError("NOT_FOUND", "Feature flag not found.", status.HTTP_404_NOT_FOUND)
    if flag.enabled is enabled:
        raise ApiError("VALIDATION_ERROR", "The feature flag is already in that state.", status.HTTP_422_UNPROCESSABLE_ENTITY)
    previous = flag.enabled
    with transaction.atomic():
        flag.enabled = enabled
        flag.updated_by = actor
        flag.updated_reason = reason
        flag.save(update_fields=["enabled", "updated_by", "updated_reason", "updated_at"])
        record_event(
            action="platform.feature_flag.updated",
            request=request,
            actor=actor,
            metadata={
                "flagId": str(flag.id),
                "key": flag.key,
                "reason": reason,
                "previousEnabled": previous,
                "enabled": enabled,
            },
        )
    return serialize_flag(flag)
