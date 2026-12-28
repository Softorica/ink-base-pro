from tests.conftest import create_user, login
from tests.test_platform import create_super_admin, platform_login


def test_provider_health_requires_super_admin(csrf_client):
    assert csrf_client.get("/api/v1/platform/health/").status_code == 401
    owner = create_user(email="health-owner@example.com")
    login(csrf_client, owner.email)
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    assert csrf_client.get("/api/v1/platform/health/").status_code == 403


def test_super_admin_sees_honest_provider_health(csrf_client):
    admin = create_super_admin(email="health-admin@example.com")
    assert platform_login(csrf_client, admin.email).status_code == 200
    response = csrf_client.get("/api/v1/platform/health/")
    assert response.status_code == 200
    payload = response.data["data"]
    names = {item["name"]: item for item in payload["probes"] + payload["providers"]}
    assert names["PostgreSQL"]["status"] == "healthy"
    assert names["Stripe Billing"]["status"] == "unconfigured"
    assert names["Stripe Connect"]["status"] == "unconfigured"
    assert names["Stripe webhooks"]["status"] == "unavailable"
    assert names["Provider costs"]["status"] == "unavailable"
    serialized = str(payload)
    assert "sk_live" not in serialized
    assert "whsec_" not in serialized
    assert payload["providers"][0]["detail"]
