from tests.conftest import create_user, login
from tests.test_platform import create_super_admin, platform_login


def test_audit_explorer_requires_super_admin(csrf_client):
    assert csrf_client.get("/api/v1/platform/audit/").status_code == 401
    owner = create_user(email="audit-owner@example.com")
    login(csrf_client, owner.email)
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    assert csrf_client.get("/api/v1/platform/audit/events/").status_code == 403


def test_super_admin_can_review_audit_events_and_cannot_export(csrf_client):
    admin = create_super_admin(email="audit-admin@example.com")
    assert platform_login(csrf_client, admin.email).status_code == 200
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)

    overview = csrf_client.get("/api/v1/platform/audit/")
    assert overview.status_code == 200
    assert overview.data["data"]["available"] is True
    assert overview.data["data"]["privacy"]["available"] is False
    assert overview.data["data"]["privacy"]["dataRequests"] == []

    events = csrf_client.get("/api/v1/platform/audit/events/?q=auth.login")
    assert events.status_code == 200
    assert events.data["data"]
    assert "password" not in str(events.data).lower()

    denied = csrf_client.get("/api/v1/platform/audit/export/")
    assert denied.status_code == 403
    denied_post = csrf_client.post("/api/v1/platform/audit/export/", {"reason": "Need a copy"}, format="json")
    assert denied_post.status_code == 403
