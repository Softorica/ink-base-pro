from datetime import timedelta

from django.contrib.auth import login
from django.db import transaction
from django.db.models import Q
from django.middleware.csrf import get_token
from django.utils import timezone
from rest_framework import status

from apps.audit.services import record_event
from apps.common.exceptions import ApiError
from apps.identity.models import User
from apps.platform.models import ImpersonationSession, SupportFlag, SupportTicket
from apps.tenancy.models import Organization, OrganizationMembership

IMPERSONATION_TTL_MINUTES = 30
SUPPORT_AVAILABLE = "Support tickets and flags are stored locally. No studio clinical or client records are exposed."


def _iso(value):
    return value.isoformat().replace("+00:00", "Z") if value else None


def serialize_ticket(ticket):
    return {
        "id": str(ticket.id),
        "organizationId": str(ticket.organization_id) if ticket.organization_id else None,
        "studioName": ticket.organization.display_name if ticket.organization_id else None,
        "subject": ticket.subject,
        "details": ticket.details,
        "status": ticket.status,
        "statusReason": ticket.status_reason,
        "createdByEmail": ticket.created_by.email if ticket.created_by_id else None,
        "createdAt": _iso(ticket.created_at),
        "updatedAt": _iso(ticket.updated_at),
    }


def serialize_flag(flag):
    return {
        "id": str(flag.id),
        "organizationId": str(flag.organization_id),
        "studioName": flag.organization.display_name,
        "label": flag.label,
        "details": flag.details,
        "severity": flag.severity,
        "isActive": flag.is_active,
        "reason": flag.reason,
        "createdByEmail": flag.created_by.email if flag.created_by_id else None,
        "clearedAt": _iso(flag.cleared_at),
        "createdAt": _iso(flag.created_at),
    }


def serialize_impersonation(session):
    return {
        "id": str(session.id),
        "adminEmail": session.admin.email,
        "targetUserId": str(session.target_user_id),
        "targetEmail": session.target_user.email,
        "organizationId": str(session.organization_id),
        "studioName": session.organization.display_name,
        "reason": session.reason,
        "startedAt": _iso(session.started_at),
        "expiresAt": _iso(session.expires_at),
        "endedAt": _iso(session.ended_at),
        "endedReason": session.ended_reason,
        "active": session.ended_at is None and session.expires_at > timezone.now(),
    }


def support_overview():
    return {
        "available": True,
        "message": SUPPORT_AVAILABLE,
        "openTickets": SupportTicket.objects.exclude(status=SupportTicket.Status.RESOLVED).count(),
        "activeFlags": SupportFlag.objects.filter(is_active=True).count(),
        "activeImpersonations": ImpersonationSession.objects.filter(
            ended_at__isnull=True,
            expires_at__gt=timezone.now(),
        ).count(),
    }


def list_tickets(*, query="", status_filter=""):
    tickets = SupportTicket.objects.select_related("organization", "created_by")
    if query:
        tickets = tickets.filter(Q(subject__icontains=query) | Q(organization__display_name__icontains=query))
    if status_filter:
        tickets = tickets.filter(status=status_filter)
    return tickets


def create_ticket(*, organization_id, subject, details, reason, actor, request):
    organization = None
    if organization_id:
        organization = Organization.objects.filter(id=organization_id).first()
        if organization is None:
            raise ApiError("NOT_FOUND", "Studio not found.", status.HTTP_404_NOT_FOUND)
    ticket = SupportTicket.objects.create(
        organization=organization,
        subject=subject.strip(),
        details=(details or "").strip(),
        status_reason=reason,
        created_by=actor,
    )
    record_event(
        action="platform.support.ticket_created",
        request=request,
        actor=actor,
        organization_id=organization.id if organization else None,
        metadata={"ticketId": str(ticket.id), "reason": reason, "subject": ticket.subject},
    )
    return serialize_ticket(ticket)


def update_ticket(*, ticket_id, new_status, reason, actor, request):
    ticket = SupportTicket.objects.select_related("organization", "created_by").filter(id=ticket_id).first()
    if ticket is None:
        raise ApiError("NOT_FOUND", "Support ticket not found.", status.HTTP_404_NOT_FOUND)
    if ticket.status == new_status:
        raise ApiError("VALIDATION_ERROR", "The ticket is already in that status.", status.HTTP_422_UNPROCESSABLE_ENTITY)
    previous = ticket.status
    ticket.status = new_status
    ticket.status_reason = reason
    ticket.save(update_fields=["status", "status_reason", "updated_at"])
    record_event(
        action="platform.support.ticket_updated",
        request=request,
        actor=actor,
        organization_id=ticket.organization_id,
        metadata={"ticketId": str(ticket.id), "reason": reason, "previousStatus": previous, "status": new_status},
    )
    return serialize_ticket(ticket)


def list_flags(*, organization_id=None, active_only=False):
    flags = SupportFlag.objects.select_related("organization", "created_by")
    if organization_id:
        flags = flags.filter(organization_id=organization_id)
    if active_only:
        flags = flags.filter(is_active=True)
    return flags


def create_flag(*, organization_id, label, details, severity, reason, actor, request):
    organization = Organization.objects.filter(id=organization_id).first()
    if organization is None:
        raise ApiError("NOT_FOUND", "Studio not found.", status.HTTP_404_NOT_FOUND)
    flag = SupportFlag.objects.create(
        organization=organization,
        label=label.strip(),
        details=(details or "").strip(),
        severity=severity,
        reason=reason,
        created_by=actor,
    )
    record_event(
        action="platform.support.flag_created",
        request=request,
        actor=actor,
        organization_id=organization.id,
        metadata={"flagId": str(flag.id), "reason": reason, "label": flag.label, "severity": flag.severity},
    )
    return serialize_flag(flag)


def clear_flag(*, flag_id, reason, actor, request):
    flag = SupportFlag.objects.select_related("organization", "created_by").filter(id=flag_id).first()
    if flag is None:
        raise ApiError("NOT_FOUND", "Support flag not found.", status.HTTP_404_NOT_FOUND)
    if not flag.is_active:
        raise ApiError("VALIDATION_ERROR", "This support flag is already cleared.", status.HTTP_422_UNPROCESSABLE_ENTITY)
    flag.is_active = False
    flag.cleared_at = timezone.now()
    flag.reason = reason
    flag.save(update_fields=["is_active", "cleared_at", "reason", "updated_at"])
    record_event(
        action="platform.support.flag_cleared",
        request=request,
        actor=actor,
        organization_id=flag.organization_id,
        metadata={"flagId": str(flag.id), "reason": reason},
    )
    return serialize_flag(flag)


def current_impersonation(request):
    session_id = request.session.get("impersonation_id")
    if not session_id:
        return None
    session = (
        ImpersonationSession.objects.select_related("admin", "target_user", "organization")
        .filter(id=session_id)
        .first()
    )
    if session is None:
        return None
    if session.ended_at or session.expires_at <= timezone.now():
        end_impersonation(request=request, reason="Support session expired.", expired=True)
        return None
    return session


def start_impersonation(*, organization_id, user_id, reason, confirmed, actor, request):
    if not confirmed:
        raise ApiError(
            "VALIDATION_ERROR",
            "Confirm the support session before impersonating a studio user.",
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            {"confirmed": ["Confirm this time-limited support session."]},
        )
    if request.session.get("impersonation_id"):
        raise ApiError("VALIDATION_ERROR", "A support session is already active.", status.HTTP_422_UNPROCESSABLE_ENTITY)
    organization = Organization.objects.filter(id=organization_id).first()
    if organization is None:
        raise ApiError("NOT_FOUND", "Studio not found.", status.HTTP_404_NOT_FOUND)
    target = User.objects.filter(id=user_id).first()
    if target is None:
        raise ApiError("NOT_FOUND", "Studio user not found.", status.HTTP_404_NOT_FOUND)
    if target.is_super_admin:
        raise ApiError("FORBIDDEN", "A Super Admin account cannot be impersonated.", status.HTTP_403_FORBIDDEN)
    membership = OrganizationMembership.objects.filter(
        organization=organization,
        user=target,
        status=OrganizationMembership.Status.ACTIVE,
    ).first()
    if membership is None:
        raise ApiError(
            "FORBIDDEN",
            "The selected user is not an active member of this studio.",
            status.HTTP_403_FORBIDDEN,
        )
    expires_at = timezone.now() + timedelta(minutes=IMPERSONATION_TTL_MINUTES)
    with transaction.atomic():
        session = ImpersonationSession.objects.create(
            admin=actor,
            target_user=target,
            organization=organization,
            reason=reason,
            expires_at=expires_at,
        )
        record_event(
            action="platform.support.impersonation_started",
            request=request,
            actor=actor,
            organization_id=organization.id,
            metadata={
                "impersonationId": str(session.id),
                "targetUserId": str(target.id),
                "reason": reason,
                "expiresAt": _iso(expires_at),
            },
        )
    login(request, target, backend="django.contrib.auth.backends.ModelBackend")
    request.session["impersonator_id"] = str(actor.id)
    request.session["impersonation_id"] = str(session.id)
    request.session["active_organization_id"] = str(organization.id)
    request.session.set_expiry(IMPERSONATION_TTL_MINUTES * 60)
    get_token(request)
    return serialize_impersonation(session)


def end_impersonation(*, request, reason, expired=False):
    session_id = request.session.get("impersonation_id")
    admin_id = request.session.get("impersonator_id")
    if not session_id or not admin_id:
        raise ApiError("VALIDATION_ERROR", "No support session is active.", status.HTTP_422_UNPROCESSABLE_ENTITY)
    session = (
        ImpersonationSession.objects.select_related("admin", "target_user", "organization")
        .filter(id=session_id)
        .first()
    )
    admin = User.objects.filter(id=admin_id, platform_role=User.PlatformRole.SUPER_ADMIN).first()
    if session and session.ended_at is None:
        session.ended_at = timezone.now()
        session.ended_reason = reason
        session.save(update_fields=["ended_at", "ended_reason"])
        record_event(
            action="platform.support.impersonation_ended",
            request=request,
            actor=admin,
            organization_id=session.organization_id,
            metadata={
                "impersonationId": str(session.id),
                "reason": reason,
                "expired": expired,
            },
        )
    request.session.pop("impersonation_id", None)
    request.session.pop("impersonator_id", None)
    request.session.pop("active_organization_id", None)
    if admin is None:
        from apps.identity.services import logout_user

        logout_user(request)
        raise ApiError("AUTH_REQUIRED", "The Super Admin session could not be restored.", status.HTTP_401_UNAUTHORIZED)
    login(request, admin, backend="django.contrib.auth.backends.ModelBackend")
    request.session.set_expiry(0)
    get_token(request)
    return serialize_impersonation(session) if session else {"ended": True}
