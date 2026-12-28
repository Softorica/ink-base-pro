from apps.audit.models import AuditEvent
from apps.identity.models import User
from apps.tenancy.models import Organization, OrganizationMembership
from tests.conftest import PASSWORD, create_user, login
from tests.test_platform import create_super_admin, platform_login


def create_studio_with_owner(email="support-owner@example.com", name="Support Studio"):
    owner = create_user(email=email, name="Support Owner")
    studio = Organization.objects.create(
        owner_type=Organization.OwnerType.BUSINESS,
        legal_name=f"{name} LLC",
        display_name=name,
        created_by=owner,
        status=Organization.Status.ACTIVE,
    )
    OrganizationMembership.objects.create(
        user=owner,
        organization=studio,
        role=OrganizationMembership.Role.OWNER,
        status=OrganizationMembership.Status.ACTIVE,
    )
    return owner, studio


def test_support_requires_super_admin(csrf_client):
    assert csrf_client.get("/api/v1/platform/support/").status_code == 401
    owner, studio = create_studio_with_owner()
    login(csrf_client, owner.email)
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    denied = csrf_client.post(
        "/api/v1/platform/support/tickets/",
        {"organizationId": str(studio.id), "subject": "Help", "reason": "Should fail"},
        format="json",
    )
    assert denied.status_code == 403


def test_super_admin_can_record_tickets_and_flags(csrf_client):
    owner, studio = create_studio_with_owner()
    admin = create_super_admin(email="support-admin@example.com")
    assert platform_login(csrf_client, admin.email).status_code == 200
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)

    overview = csrf_client.get("/api/v1/platform/support/")
    assert overview.status_code == 200
    assert overview.data["data"]["openTickets"] == 0

    ticket = csrf_client.post(
        "/api/v1/platform/support/tickets/",
        {
            "organizationId": str(studio.id),
            "subject": "Billing question",
            "details": "Owner asked about trial end.",
            "reason": "Recorded from support call",
        },
        format="json",
    )
    assert ticket.status_code == 201
    ticket_id = ticket.data["data"]["id"]
    assert AuditEvent.objects.filter(action="platform.support.ticket_created", organization_id=studio.id).exists()

    updated = csrf_client.post(
        f"/api/v1/platform/support/tickets/{ticket_id}/status/",
        {"status": "resolved", "reason": "Answered by email"},
        format="json",
    )
    assert updated.status_code == 200
    assert updated.data["data"]["status"] == "resolved"

    flag = csrf_client.post(
        "/api/v1/platform/support/flags/",
        {
            "organizationId": str(studio.id),
            "label": "Needs follow-up",
            "severity": "warning",
            "reason": "Owner requested a callback",
        },
        format="json",
    )
    assert flag.status_code == 201
    detail = csrf_client.get(f"/api/v1/platform/studios/{studio.id}/")
    assert detail.data["data"]["support"]["available"] is True
    assert detail.data["data"]["support"]["flags"][0]["label"] == "Needs follow-up"
    assert "clientId" not in detail.data["data"]


def test_impersonation_is_confirmed_time_limited_and_audited(csrf_client):
    owner, studio = create_studio_with_owner(email="impersonation-owner@example.com", name="Impersonation Studio")
    admin = create_super_admin(email="impersonation-admin@example.com")
    other_admin = User.objects.create_platform_admin(
        email="other-admin@example.com",
        password=PASSWORD,
        full_name="Other Admin",
        terms_version="v4",
    )
    other_admin.email_verified_at = owner.email_verified_at
    other_admin.save(update_fields=["email_verified_at"])
    assert platform_login(csrf_client, admin.email).status_code == 200
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)

    unconfirmed = csrf_client.post(
        "/api/v1/platform/support/impersonation/",
        {
            "organizationId": str(studio.id),
            "userId": str(owner.id),
            "reason": "Need to inspect workspace",
            "confirmed": False,
        },
        format="json",
    )
    assert unconfirmed.status_code == 422

    blocked_admin = csrf_client.post(
        "/api/v1/platform/support/impersonation/",
        {
            "organizationId": str(studio.id),
            "userId": str(other_admin.id),
            "reason": "Cannot impersonate admin",
            "confirmed": True,
        },
        format="json",
    )
    assert blocked_admin.status_code == 403

    started = csrf_client.post(
        "/api/v1/platform/support/impersonation/",
        {
            "organizationId": str(studio.id),
            "userId": str(owner.id),
            "reason": "Owner asked for help with workspace",
            "confirmed": True,
        },
        format="json",
    )
    assert started.status_code == 201
    assert started.data["data"]["targetEmail"] == owner.email
    assert AuditEvent.objects.filter(action="platform.support.impersonation_started", organization_id=studio.id).exists()
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)

    me = csrf_client.get("/api/v1/auth/me/")
    assert me.status_code == 200
    assert me.data["data"]["email"] == owner.email
    assert me.data["data"]["impersonation"]["adminEmail"] == admin.email
    denied_platform = csrf_client.get("/api/v1/platform/dashboard/")
    assert denied_platform.status_code == 403

    ended = csrf_client.post(
        "/api/v1/platform/support/impersonation/end/",
        {"reason": "Support finished"},
        format="json",
    )
    assert ended.status_code == 200, ended.data
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    restored = csrf_client.get("/api/v1/auth/me/")
    assert restored.data["data"]["email"] == admin.email
    assert restored.data["data"]["impersonation"] is None
    assert AuditEvent.objects.filter(action="platform.support.impersonation_ended", organization_id=studio.id).exists()
