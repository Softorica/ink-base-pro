from tests.conftest import create_user, login
from tests.test_platform import create_super_admin, platform_login


def test_connect_queue_requires_super_admin(csrf_client):
    assert csrf_client.get("/api/v1/platform/connect/").status_code == 401
    owner = create_user(email="connect-owner@example.com")
    login(csrf_client, owner.email)
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    assert csrf_client.get("/api/v1/platform/connect/").status_code == 403


def test_connect_queue_is_honestly_unavailable(csrf_client):
    admin = create_super_admin(email="connect-admin@example.com")
    assert platform_login(csrf_client, admin.email).status_code == 200
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    queue = csrf_client.get("/api/v1/platform/connect/")
    assert queue.status_code == 200
    assert queue.data["data"]["available"] is False
    assert queue.data["data"]["stripeConfigured"] is False
    assert queue.data["data"]["requests"] == []
    denied = csrf_client.post(
        "/api/v1/platform/connect/",
        {"action": "approve", "reason": "Should not approve"},
        format="json",
    )
    assert denied.status_code == 409
