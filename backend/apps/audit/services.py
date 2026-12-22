from apps.audit.models import AuditEvent


def client_ip(request):
    if request is None:
        return None
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")


def record_event(*, action, request=None, actor=None, organization_id=None, metadata=None):
    return AuditEvent.objects.create(
        actor=actor if getattr(actor, "is_authenticated", False) else None,
        organization_id=organization_id,
        action=action,
        request_id=getattr(request, "request_id", "") if request is not None else "",
        ip_address=client_ip(request),
        metadata=metadata or {},
    )
