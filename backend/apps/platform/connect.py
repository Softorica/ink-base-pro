from rest_framework import status

from apps.common.exceptions import ApiError

CONNECT_MESSAGE = (
    "Stripe Connect is not configured. No studio Connect requests or connected-account records exist. "
    "Approval, remediation, and provider capability review cannot run until Stripe Connect is implemented and configured."
)


def connect_queue():
    return {
        "available": False,
        "stripeConfigured": False,
        "message": CONNECT_MESSAGE,
        "requests": [],
        "counts": {"total": 0, "pending": 0, "approved": 0, "rejected": 0},
    }


def deny_connect_action():
    raise ApiError(
        "BILLING_UNAVAILABLE",
        CONNECT_MESSAGE,
        status.HTTP_409_CONFLICT,
    )
