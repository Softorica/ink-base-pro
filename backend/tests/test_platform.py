from io import StringIO
from unittest.mock import patch

from django.core.management import call_command
from django.core.management.base import CommandError
from django.utils import timezone
from django_otp.oath import totp
from django_otp.plugins.otp_totp.models import TOTPDevice

from apps.audit.models import AuditEvent
from apps.identity.models import User
from apps.tenancy.models import Organization
from tests.conftest import PASSWORD, create_user, login


def current_totp(device):
    return f"{totp(device.bin_key):06d}"


def enroll_mfa(user):
    TOTPDevice.objects.filter(user=user).delete()
    device = TOTPDevice.objects.create(user=user, name="default", confirmed=True)
    user.mfa_enabled = True
    user.save(update_fields=["mfa_enabled"])
    return device


def create_super_admin(email="platform@example.com", enroll=True):
    user = User.objects.create_platform_admin(
        email=email,
        password=PASSWORD,
        full_name="Platform Owner",
        terms_version="v4",
    )
    user.email_verified_at = timezone.now()
    user.save(update_fields=["email_verified_at"])
    if enroll:
        enroll_mfa(user)
    return user


def platform_password_login(client, email, password=PASSWORD):
    client.get("/api/v1/auth/csrf/")
    token = client.cookies["inkbase_csrf"].value
    client.credentials(HTTP_X_CSRFTOKEN=token)
    return client.post(
        "/api/v1/platform/auth/login/",
        {"email": email, "password": password, "rememberMe": False},
        format="json",
    )


def platform_login(client, email, password=PASSWORD):
    response = platform_password_login(client, email, password)
    payload = response.data.get("data") or {}
    if response.status_code == 200 and payload.get("mfaRequired"):
        user = User.objects.get(email=email)
        device = TOTPDevice.objects.filter(user=user, confirmed=True).first()
        client.credentials(HTTP_X_CSRFTOKEN=client.cookies["inkbase_csrf"].value)
        response = client.post(
            "/api/v1/auth/mfa/verify/",
            {"challengeId": payload["challengeId"], "code": current_totp(device)},
            format="json",
        )
    if "inkbase_csrf" in client.cookies:
        client.credentials(HTTP_X_CSRFTOKEN=client.cookies["inkbase_csrf"].value)
    return response


def test_public_signup_never_grants_super_admin(csrf_client):
    response = csrf_client.post(
        "/api/v1/auth/register/",
        {
            "name": "Studio Owner",
            "email": "owner-signup@example.com",
            "password": PASSWORD,
            "confirmPassword": PASSWORD,
            "termsVersion": "v4",
        },
        format="json",
    )
    assert response.status_code == 201
    user = User.objects.get(email="owner-signup@example.com")
    assert user.platform_role == ""
    assert user.is_super_admin is False
    assert user.is_superuser is False


def test_create_super_admin_command_creates_verified_platform_user():
    with patch("apps.identity.management.commands.create_super_admin.getpass", side_effect=[PASSWORD, PASSWORD]):
        out = StringIO()
        call_command("create_super_admin", email="first-admin@example.com", stdout=out)
    user = User.objects.get(email="first-admin@example.com")
    assert user.is_super_admin
    assert user.is_email_verified
    assert user.is_superuser is False
    assert PASSWORD not in out.getvalue()
    assert AuditEvent.objects.filter(action="platform.super_admin.created", actor=user).exists()


def test_create_super_admin_command_rejects_short_password():
    with patch("apps.identity.management.commands.create_super_admin.getpass", side_effect=["short", "short"]):
        try:
            call_command("create_super_admin", email="short-admin@example.com")
            raised = False
        except CommandError:
            raised = True
    assert raised
    assert not User.objects.filter(email="short-admin@example.com").exists()


def test_super_admin_login_and_dashboard(csrf_client):
    admin = create_super_admin()
    response = platform_login(csrf_client, admin.email)
    assert response.status_code == 200
    assert response.data["data"]["user"]["platformRole"] == "super_admin"
    dashboard = csrf_client.get("/api/v1/platform/dashboard/")
    assert dashboard.status_code == 200
    payload = dashboard.data["data"]
    assert payload["totalStudios"] == 0
    assert payload["setupPendingStudios"] == 0
    assert payload["recentStudios"] == []
    assert payload["subscriptions"]["available"] is True
    assert payload["subscriptions"]["stripeConfigured"] is False
    assert payload["subscriptions"]["total"] == 0
    assert payload["plans"]["available"] is True
    assert payload["plans"]["total"] == 0
    assert payload["incidents"]["available"] is True
    assert payload["incidents"]["open"] == 0
    assert payload["supportFlags"]["available"] is True
    assert payload["supportFlags"]["active"] == 0
    assert payload["paymentHealth"]["available"] is False


def test_unauthenticated_platform_dashboard_is_denied(csrf_client):
    response = csrf_client.get("/api/v1/platform/dashboard/")
    assert response.status_code in {401, 403}


def test_dashboard_counts_are_platform_wide(csrf_client):
    owner = create_user(email="dash-owner@example.com")
    login(csrf_client, owner.email)
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    created = csrf_client.post(
        "/api/v1/organizations/",
        {"type": "business", "legalName": "Dash Studio LLC", "displayName": "Dash Studio"},
        format="json",
    )
    studio_id = created.data["data"]["id"]
    Organization.objects.filter(id=studio_id).update(status=Organization.Status.ACTIVE)
    csrf_client.post("/api/v1/auth/logout/", {}, format="json")

    other = create_user(email="dash-other@example.com")
    other_client = csrf_client.__class__(enforce_csrf_checks=True)
    login(other_client, other.email)
    other_client.credentials(HTTP_X_CSRFTOKEN=other_client.cookies["inkbase_csrf"].value)
    other_client.post(
        "/api/v1/organizations/",
        {"type": "individual", "legalName": "Pending Studio", "displayName": "Pending Studio"},
        format="json",
    )

    admin = create_super_admin()
    assert platform_login(csrf_client, admin.email).status_code == 200
    dashboard = csrf_client.get("/api/v1/platform/dashboard/")
    payload = dashboard.data["data"]
    assert dashboard.status_code == 200
    assert payload["totalStudios"] == 2
    assert payload["activeStudios"] == 1
    assert payload["setupPendingStudios"] == 1
    assert payload["studiosByStatus"]["active"] == 1
    assert payload["studiosByStatus"]["setup_pending"] == 1
    names = {item["displayName"] for item in payload["recentStudios"]}
    assert names == {"Dash Studio", "Pending Studio"}
    assert "client" not in payload
    assert payload["totalUsers"] >= 3


def test_normal_user_cannot_use_platform_login_or_apis(csrf_client):
    owner = create_user(email="studio-owner@example.com")
    denied = platform_login(csrf_client, owner.email)
    assert denied.status_code == 403
    me = csrf_client.get("/api/v1/auth/me/")
    assert me.status_code == 401

    login(csrf_client, owner.email)
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    for path in (
        "/api/v1/platform/dashboard/",
        "/api/v1/platform/studios/",
        "/api/v1/platform/subscriptions/",
        "/api/v1/platform/plans/",
        "/api/v1/platform/subscriptions/records/",
        "/api/v1/platform/billing/invoices/",
        "/api/v1/platform/support/",
        "/api/v1/platform/support/tickets/",
        "/api/v1/platform/support/flags/",
        "/api/v1/platform/flags/",
        "/api/v1/platform/health/",
        "/api/v1/platform/incidents/",
        "/api/v1/platform/audit/",
        "/api/v1/platform/connect/",
        "/api/v1/platform/settings/",
        "/api/v1/platform/reports/",
    ):
        response = csrf_client.get(path)
        assert response.status_code == 403


def test_django_superuser_is_not_automatically_super_admin(csrf_client):
    user = User.objects.create_superuser(email="django-admin@example.com", password=PASSWORD, full_name="Django Admin")
    user.email_verified_at = timezone.now()
    user.save(update_fields=["email_verified_at"])
    denied = platform_login(csrf_client, user.email)
    assert denied.status_code == 403


def test_super_admin_logout_ends_platform_session(csrf_client):
    admin = create_super_admin()
    assert platform_login(csrf_client, admin.email).status_code == 200
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    logout = csrf_client.post("/api/v1/auth/logout/", {}, format="json")
    assert logout.status_code == 200
    dashboard = csrf_client.get("/api/v1/platform/dashboard/")
    assert dashboard.status_code == 401


def test_studio_listing_detail_activation_and_suspension(csrf_client):
    owner = create_user(email="listed-owner@example.com")
    login(csrf_client, owner.email)
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    created = csrf_client.post(
        "/api/v1/organizations/",
        {"type": "business", "legalName": "Listed Studio LLC", "displayName": "Listed Studio"},
        format="json",
    )
    studio_id = created.data["data"]["id"]
    csrf_client.post("/api/v1/auth/logout/", {}, format="json")

    admin = create_super_admin()
    assert platform_login(csrf_client, admin.email).status_code == 200
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)

    listing = csrf_client.get("/api/v1/platform/studios/?q=Listed")
    assert listing.status_code == 200
    assert listing.data["data"][0]["id"] == studio_id
    assert listing.data["pagination"]["total"] == 1

    detail = csrf_client.get(f"/api/v1/platform/studios/{studio_id}/")
    assert detail.status_code == 200
    assert detail.data["data"]["displayName"] == "Listed Studio"
    assert detail.data["data"]["status"] == "setup_pending"

    activated = csrf_client.post(
        f"/api/v1/platform/studios/{studio_id}/status/",
        {"status": "active", "reason": "Onboarding checks completed"},
        format="json",
    )
    assert activated.status_code == 200
    assert activated.data["data"]["status"] == "active"

    suspended = csrf_client.post(
        f"/api/v1/platform/studios/{studio_id}/status/",
        {"status": "suspended", "reason": "Policy review"},
        format="json",
    )
    assert suspended.status_code == 200
    assert suspended.data["data"]["status"] == "suspended"
    assert AuditEvent.objects.filter(action="platform.studio.suspended", organization_id=studio_id).exists()

    reactivated = csrf_client.post(
        f"/api/v1/platform/studios/{studio_id}/status/",
        {"status": "active", "reason": "Review cleared"},
        format="json",
    )
    assert reactivated.status_code == 200
    assert reactivated.data["data"]["status"] == "active"
    assert AuditEvent.objects.filter(action="platform.studio.reactivated", organization_id=studio_id).exists()


def test_studio_management_requires_super_admin_and_a_reason(csrf_client):
    listing = csrf_client.get("/api/v1/platform/studios/")
    assert listing.status_code == 401
    detail = csrf_client.get("/api/v1/platform/studios/00000000-0000-0000-0000-000000000001/")
    status_change = csrf_client.post(
        "/api/v1/platform/studios/00000000-0000-0000-0000-000000000001/status/",
        {"status": "suspended", "reason": "Unauthenticated"},
        format="json",
    )
    assert detail.status_code == 401
    assert status_change.status_code == 401

    owner = create_user(email="studio-api-owner@example.com")
    login(csrf_client, owner.email)
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    created = csrf_client.post(
        "/api/v1/organizations/",
        {"type": "business", "legalName": "Guarded Studio LLC", "displayName": "Guarded Studio"},
        format="json",
    )
    studio_id = created.data["data"]["id"]
    denied_list = csrf_client.get("/api/v1/platform/studios/")
    denied_detail = csrf_client.get(f"/api/v1/platform/studios/{studio_id}/")
    denied_status = csrf_client.post(
        f"/api/v1/platform/studios/{studio_id}/status/",
        {"status": "suspended", "reason": "Should not apply"},
        format="json",
    )
    assert denied_list.status_code == 403
    assert denied_detail.status_code == 403
    assert denied_status.status_code == 403
    csrf_client.post("/api/v1/auth/logout/", {}, format="json")

    admin = create_super_admin(email="studio-guard-admin@example.com")
    assert platform_login(csrf_client, admin.email).status_code == 200
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    missing = csrf_client.post(
        f"/api/v1/platform/studios/{studio_id}/status/",
        {"status": "suspended", "reason": "no"},
        format="json",
    )
    assert missing.status_code == 422
    suspended = csrf_client.post(
        f"/api/v1/platform/studios/{studio_id}/status/",
        {"status": "suspended", "reason": "Policy review"},
        format="json",
    )
    assert suspended.status_code == 200
    event = AuditEvent.objects.get(action="platform.studio.suspended", organization_id=studio_id)
    assert event.actor_id == admin.id
    assert event.metadata["reason"] == "Policy review"
    assert event.created_at is not None
    repeat = csrf_client.post(
        f"/api/v1/platform/studios/{studio_id}/status/",
        {"status": "suspended", "reason": "Already suspended"},
        format="json",
    )
    assert repeat.status_code == 422
    detail = csrf_client.get(f"/api/v1/platform/studios/{studio_id}/")
    assert detail.data["data"]["statusHistory"][0]["action"] == "platform.studio.suspended"
    assert "password" not in detail.data["data"]


def test_studio_search_and_pagination(csrf_client):
    owner = create_user(email="page-owner@example.com")
    Organization.objects.bulk_create(
        [
            Organization(
                owner_type=Organization.OwnerType.BUSINESS,
                legal_name=f"Paged Studio {index} LLC",
                display_name=f"Paged Studio {index}",
                created_by=owner,
                status=Organization.Status.ACTIVE,
            )
            for index in range(26)
        ]
    )
    admin = create_super_admin(email="page-admin@example.com")
    assert platform_login(csrf_client, admin.email).status_code == 200
    page_one = csrf_client.get("/api/v1/platform/studios/?q=Paged&page=1")
    page_two = csrf_client.get("/api/v1/platform/studios/?q=Paged&status=active&page=2")
    assert page_one.status_code == 200
    assert page_one.data["pagination"]["total"] == 26
    assert page_one.data["pagination"]["pageSize"] == 25
    assert len(page_one.data["data"]) == 25
    assert page_two.status_code == 200
    assert page_two.data["pagination"]["page"] == 2
    assert len(page_two.data["data"]) == 1
    legal = csrf_client.get("/api/v1/platform/studios/?q=Paged Studio 3 LLC")
    assert legal.data["pagination"]["total"] == 1


def test_suspended_studio_blocks_member_access(csrf_client):
    owner = create_user(email="suspend-owner@example.com")
    login(csrf_client, owner.email)
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    created = csrf_client.post(
        "/api/v1/organizations/",
        {"type": "individual", "legalName": "Hold Studio", "displayName": "Hold Studio"},
        format="json",
    )
    studio_id = created.data["data"]["id"]
    Organization.objects.filter(id=studio_id).update(status=Organization.Status.SUSPENDED)

    detail = csrf_client.get(f"/api/v1/organizations/{studio_id}/")
    assert detail.status_code == 403
    assert detail.data["error"]["code"] == "ORG_SUSPENDED"

    other = create_user(email="other-owner@example.com")
    other_client = csrf_client.__class__(enforce_csrf_checks=True)
    login(other_client, other.email)
    other_client.credentials(HTTP_X_CSRFTOKEN=other_client.cookies["inkbase_csrf"].value)
    denied = other_client.get(f"/api/v1/organizations/{studio_id}/")
    assert denied.status_code == 403


def test_existing_studio_login_still_works(csrf_client):
    owner = create_user(email="still-works@example.com")
    response = login(csrf_client, owner.email)
    assert response.status_code == 200
    me = csrf_client.get("/api/v1/auth/me/")
    assert me.status_code == 200
    assert me.data["data"]["platformRole"] is None


def test_platform_reports_and_settings_require_super_admin(csrf_client):
    admin = create_super_admin()
    assert platform_login(csrf_client, admin.email).status_code == 200
    settings = csrf_client.get("/api/v1/platform/settings/")
    reports = csrf_client.get("/api/v1/platform/reports/")
    subscriptions = csrf_client.get("/api/v1/platform/subscriptions/")
    assert settings.status_code == 200
    assert settings.data["data"]["oauthEnabled"] is False
    assert reports.status_code == 200
    assert reports.data["data"]["superAdmins"] == 1
    assert reports.data["data"]["support"]["available"] is True
    assert reports.data["data"]["incidents"]["open"] == 0
    assert reports.data["data"]["featureFlags"]["available"] is True
    assert subscriptions.status_code == 200
    assert subscriptions.data["data"]["available"] is True
    assert subscriptions.data["data"]["stripeConfigured"] is False
    assert subscriptions.data["data"]["records"] == []
    assert subscriptions.data["data"]["invoices"] == []
