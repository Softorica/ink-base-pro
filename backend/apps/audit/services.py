import uuid

from django.db import connection

from apps.audit.models import AuditEvent


def client_ip(request):
    if request is None:
        return None
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")


def _current_returning_id():
    if connection.vendor != "postgresql":
        return ""
    with connection.cursor() as cursor:
        cursor.execute("SELECT current_setting('app.audit_returning_id', true)")
        return cursor.fetchone()[0] or ""


def _set_returning_id(event_id):
    if connection.vendor != "postgresql":
        return
    with connection.cursor() as cursor:
        cursor.execute("SELECT set_config('app.audit_returning_id', %s, false)", [event_id])


def record_event(*, action, request=None, actor=None, organization_id=None, metadata=None):
    event_id = uuid.uuid4()
    previous_returning_id = _current_returning_id()
    _set_returning_id(str(event_id))
    try:
        return AuditEvent.objects.create(
            id=event_id,
            actor=actor if getattr(actor, "is_authenticated", False) else None,
            organization_id=organization_id,
            action=action,
            request_id=getattr(request, "request_id", "") if request is not None else "",
            ip_address=client_ip(request),
            metadata=metadata or {},
        )
    finally:
        _set_returning_id(previous_returning_id)
