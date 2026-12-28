from apps.audit.models import AuditEvent
from apps.tenancy.models import Organization, OrganizationMembership
from tests.conftest import create_user, login
from tests.test_platform import create_super_admin, platform_login


def test_incidents_require_super_admin(csrf_client):
    assert csrf_client.get("/api/v1/platform/incidents/").status_code == 401
    owner = create_user(email="incident-owner@example.com")
    login(csrf_client, owner.email)
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    assert csrf_client.get("/api/v1/platform/incidents/").status_code == 403


def test_super_admin_can_record_incidents_and_recovery(csrf_client):
    owner = create_user(email="incident-studio-owner@example.com")
    studio = Organization.objects.create(
        owner_type=Organization.OwnerType.BUSINESS,
        legal_name="Incident Studio LLC",
        display_name="Incident Studio",
        created_by=owner,
        status=Organization.Status.ACTIVE,
    )
    OrganizationMembership.objects.create(
        user=owner,
        organization=studio,
        role=OrganizationMembership.Role.OWNER,
        status=OrganizationMembership.Status.ACTIVE,
    )
    admin = create_super_admin(email="incident-admin@example.com")
    assert platform_login(csrf_client, admin.email).status_code == 200
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)

    overview = csrf_client.get("/api/v1/platform/incidents/")
    assert overview.status_code == 200
    assert overview.data["data"]["open"] == 0
    assert all(item["status"] == "not_recorded" for item in overview.data["data"]["recovery"])

    missing_studio = csrf_client.post(
        "/api/v1/platform/incidents/records/",
        {
            "title": "Cross-tenant suspicion",
            "category": "cross_tenant",
            "severity": "critical",
            "reason": "Need studio scope",
        },
        format="json",
    )
    assert missing_studio.status_code == 422

    created = csrf_client.post(
        "/api/v1/platform/incidents/records/",
        {
            "organizationId": str(studio.id),
            "title": "Cross-tenant suspicion",
            "details": "Access review requested.",
            "category": "cross_tenant",
            "severity": "critical",
            "reason": "Recorded during incident review",
        },
        format="json",
    )
    assert created.status_code == 201
    incident_id = created.data["data"]["id"]
    assert AuditEvent.objects.filter(action="platform.incident.created", organization_id=studio.id).exists()

    updated = csrf_client.post(
        f"/api/v1/platform/incidents/records/{incident_id}/status/",
        {"status": "resolved", "reason": "Access review completed"},
        format="json",
    )
    assert updated.status_code == 200
    assert updated.data["data"]["status"] == "resolved"

    recovery_id = overview.data["data"]["recovery"][0]["id"]
    recovery = csrf_client.post(
        f"/api/v1/platform/incidents/recovery/{recovery_id}/",
        {"status": "blocked", "reason": "No backup restore has been performed yet"},
        format="json",
    )
    assert recovery.status_code == 200
    assert recovery.data["data"]["status"] == "blocked"
    assert AuditEvent.objects.filter(action="platform.recovery.updated").exists()
