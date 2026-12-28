from apps.audit.models import AuditEvent
from apps.platform.models import FeatureFlag
from tests.conftest import create_user, login
from tests.test_platform import create_super_admin, platform_login


def test_feature_flags_require_super_admin(csrf_client):
    assert csrf_client.get("/api/v1/platform/flags/").status_code == 401
    owner = create_user(email="flags-owner@example.com")
    login(csrf_client, owner.email)
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    assert csrf_client.get("/api/v1/platform/flags/").status_code == 403


def test_super_admin_can_review_and_update_documented_flags(csrf_client):
    admin = create_super_admin(email="flags-admin@example.com")
    assert platform_login(csrf_client, admin.email).status_code == 200
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)

    listing = csrf_client.get("/api/v1/platform/flags/")
    assert listing.status_code == 200
    keys = {item["key"] for item in listing.data["data"]["flags"]}
    assert keys == {
        "oauth-google",
        "oauth-microsoft",
        "oauth-facebook",
        "oauth-apple",
        "stripe-billing",
        "stripe-connect",
        "custom-email-domain",
    }
    assert listing.data["data"]["enabledCount"] == 0
    flag = next(item for item in listing.data["data"]["flags"] if item["key"] == "oauth-google")
    assert flag["enabled"] is False

    updated = csrf_client.post(
        f"/api/v1/platform/flags/{flag['id']}/",
        {"enabled": True, "reason": "Prepare optional Google rollout"},
        format="json",
    )
    assert updated.status_code == 200
    assert updated.data["data"]["enabled"] is True
    assert FeatureFlag.objects.get(key="oauth-google").enabled is True
    assert AuditEvent.objects.filter(action="platform.feature_flag.updated").exists()

    settings = csrf_client.get("/api/v1/platform/settings/")
    assert settings.data["data"]["featureFlagsAvailable"] is True
    assert settings.data["data"]["oauthEnabled"] is False
    assert settings.data["data"]["featureFlagsEnabled"] == 1
