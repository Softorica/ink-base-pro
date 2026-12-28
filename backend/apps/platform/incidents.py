from django.db import transaction
from django.db.models import Q
from rest_framework import status

from apps.audit.services import record_event
from apps.common.exceptions import ApiError
from apps.platform.models import PlatformIncident, RecoveryChecklistItem
from apps.tenancy.models import Organization

INCIDENT_MESSAGE = (
    "Incident records are created only when a Super Admin records them. No backup success or uptime percentage is simulated."
)

RECOVERY_ITEMS = (
    {
        "key": "backup-restore-test",
        "title": "Backup restore test",
        "description": "Record whether a backup was restored in a test environment. Completion is never assumed.",
    },
    {
        "key": "elevated-errors-review",
        "title": "Elevated errors review",
        "description": "Record the review of elevated platform errors.",
    },
    {
        "key": "cross-tenant-review",
        "title": "Cross-tenant incident review",
        "description": "Record the review of any suspected cross-tenant access.",
    },
)


def _iso(value):
    return value.isoformat().replace("+00:00", "Z") if value else None


def serialize_incident(incident):
    return {
        "id": str(incident.id),
        "organizationId": str(incident.organization_id) if incident.organization_id else None,
        "studioName": incident.organization.display_name if incident.organization_id else None,
        "title": incident.title,
        "details": incident.details,
        "category": incident.category,
        "severity": incident.severity,
        "status": incident.status,
        "statusReason": incident.status_reason,
        "createdByEmail": incident.created_by.email if incident.created_by_id else None,
        "createdAt": _iso(incident.created_at),
        "updatedAt": _iso(incident.updated_at),
    }


def serialize_recovery_item(item):
    return {
        "id": str(item.id),
        "key": item.key,
        "title": item.title,
        "description": item.description,
        "status": item.status,
        "reason": item.reason,
        "updatedByEmail": item.updated_by.email if item.updated_by_id else None,
        "updatedAt": _iso(item.updated_at),
    }


def ensure_recovery_items():
    for item in RECOVERY_ITEMS:
        RecoveryChecklistItem.objects.get_or_create(
            key=item["key"],
            defaults={"title": item["title"], "description": item["description"]},
        )


def incident_overview():
    ensure_recovery_items()
    incidents = PlatformIncident.objects.all()
    return {
        "available": True,
        "message": INCIDENT_MESSAGE,
        "open": incidents.exclude(status=PlatformIncident.Status.RESOLVED).count(),
        "resolved": incidents.filter(status=PlatformIncident.Status.RESOLVED).count(),
        "criticalOpen": incidents.exclude(status=PlatformIncident.Status.RESOLVED)
        .filter(severity=PlatformIncident.Severity.CRITICAL)
        .count(),
        "recovery": [serialize_recovery_item(item) for item in RecoveryChecklistItem.objects.select_related("updated_by")],
    }


def list_incidents(*, query="", status_filter="", category=""):
    incidents = PlatformIncident.objects.select_related("organization", "created_by")
    if query:
        incidents = incidents.filter(Q(title__icontains=query) | Q(organization__display_name__icontains=query))
    if status_filter:
        incidents = incidents.filter(status=status_filter)
    if category:
        incidents = incidents.filter(category=category)
    return incidents


def create_incident(*, organization_id, title, details, category, severity, reason, actor, request):
    organization = None
    if organization_id:
        organization = Organization.objects.filter(id=organization_id).first()
        if organization is None:
            raise ApiError("NOT_FOUND", "Studio not found.", status.HTTP_404_NOT_FOUND)
    if category == PlatformIncident.Category.CROSS_TENANT and organization is None:
        raise ApiError(
            "VALIDATION_ERROR",
            "A cross-tenant incident must name the affected studio.",
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            {"organizationId": ["Select the affected studio."]},
        )
    incident = PlatformIncident.objects.create(
        organization=organization,
        title=title.strip(),
        details=(details or "").strip(),
        category=category,
        severity=severity,
        status_reason=reason,
        created_by=actor,
    )
    record_event(
        action="platform.incident.created",
        request=request,
        actor=actor,
        organization_id=organization.id if organization else None,
        metadata={
            "incidentId": str(incident.id),
            "reason": reason,
            "category": category,
            "severity": severity,
        },
    )
    return serialize_incident(incident)


def update_incident(*, incident_id, new_status, reason, actor, request):
    incident = PlatformIncident.objects.select_related("organization", "created_by").filter(id=incident_id).first()
    if incident is None:
        raise ApiError("NOT_FOUND", "Incident not found.", status.HTTP_404_NOT_FOUND)
    if incident.status == new_status:
        raise ApiError("VALIDATION_ERROR", "The incident is already in that status.", status.HTTP_422_UNPROCESSABLE_ENTITY)
    previous = incident.status
    incident.status = new_status
    incident.status_reason = reason
    incident.save(update_fields=["status", "status_reason", "updated_at"])
    record_event(
        action="platform.incident.updated",
        request=request,
        actor=actor,
        organization_id=incident.organization_id,
        metadata={
            "incidentId": str(incident.id),
            "reason": reason,
            "previousStatus": previous,
            "status": new_status,
        },
    )
    return serialize_incident(incident)


def update_recovery_item(*, item_id, new_status, reason, actor, request):
    ensure_recovery_items()
    item = RecoveryChecklistItem.objects.select_related("updated_by").filter(id=item_id).first()
    if item is None:
        raise ApiError("NOT_FOUND", "Recovery checklist item not found.", status.HTTP_404_NOT_FOUND)
    if item.status == new_status:
        raise ApiError("VALIDATION_ERROR", "The recovery item is already in that status.", status.HTTP_422_UNPROCESSABLE_ENTITY)
    previous = item.status
    with transaction.atomic():
        item.status = new_status
        item.reason = reason
        item.updated_by = actor
        item.save(update_fields=["status", "reason", "updated_by", "updated_at"])
        record_event(
            action="platform.recovery.updated",
            request=request,
            actor=actor,
            metadata={
                "itemId": str(item.id),
                "key": item.key,
                "reason": reason,
                "previousStatus": previous,
                "status": new_status,
            },
        )
    return serialize_recovery_item(item)
