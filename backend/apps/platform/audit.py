from django.db.models import Q
from rest_framework import status

from apps.audit.models import AuditEvent
from apps.common.exceptions import ApiError
from apps.platform.services import serialize_activity

AUDIT_MESSAGE = (
    "Audit explorer lists recorded platform and tenant events. Studio clinical and client records are not included."
)
PRIVACY_UNAVAILABLE = (
    "Data request and retention workflows cannot run until studio client privacy records exist in the backend."
)


def list_events(*, query="", action="", organization_id=""):
    events = AuditEvent.objects.select_related("actor")
    if query:
        events = events.filter(Q(action__icontains=query) | Q(actor__email__icontains=query) | Q(request_id__icontains=query))
    if action:
        events = events.filter(action=action)
    if organization_id:
        events = events.filter(organization_id=organization_id)
    return events


def audit_overview():
    return {
        "available": True,
        "message": AUDIT_MESSAGE,
        "total": AuditEvent.objects.count(),
        "privacy": {
            "available": False,
            "message": PRIVACY_UNAVAILABLE,
            "dataRequests": [],
            "retention": None,
        },
    }


def deny_export():
    raise ApiError(
        "FORBIDDEN",
        "Super Admin audit export is not authorized. Use the audit explorer to review recorded events.",
        status.HTTP_403_FORBIDDEN,
    )
