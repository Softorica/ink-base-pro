from datetime import timedelta

from django.utils import timezone
from django_otp.plugins.otp_totp.models import TOTPDevice
from rest_framework.test import APIClient

from apps.audit.models import AuditEvent
from apps.identity.models import RecoveryCode, User
from tests.conftest import PASSWORD, create_user, login
from tests.test_platform import (
    create_super_admin,
    current_totp,
    enroll_mfa,
    platform_login,
    platform_password_login,
)


PLATFORM_PATHS = (
    "/api/v1/platform/dashboard/",
    "/api/v1/platform/studios/",
    "/api/v1/platform/settings/",
    "/api/v1/platform/reports/",
)


def _refresh_csrf(client):
    client.credentials(HTTP_X_CSRFTOKEN=client.cookies["inkbase_csrf"].value)


def test_unenrolled_super_admin_cannot_access_platform_apis(csrf_client):
    admin = create_super_admin(email="unenrolled-admin@example.com", enroll=False)
    response = platform_password_login(csrf_client, admin.email)
    assert response.status_code == 200
    assert response.data["data"]["mfaEnrollmentRequired"] is True
    assert response.data["data"]["user"]["mfaEnabled"] is False
    _refresh_csrf(csrf_client)
    me = csrf_client.get("/api/v1/auth/me/")
    assert me.status_code == 200
    assert me.data["data"]["platformRole"] == "super_admin"
    assert me.data["data"]["mfaEnabled"] is False
    assert "secret" not in me.data["data"]
    for path in PLATFORM_PATHS:
        denied = csrf_client.get(path)
        assert denied.status_code == 403


def test_existing_unenrolled_session_cannot_bypass_mfa(csrf_client):
    admin = create_super_admin(email="session-admin@example.com", enroll=False)
    login(csrf_client, admin.email)
    _refresh_csrf(csrf_client)
    assert csrf_client.get("/api/v1/platform/dashboard/").status_code == 403
    setup = csrf_client.post("/api/v1/platform/auth/mfa/setup/", {}, format="json")
    assert setup.status_code == 200
    assert setup.data["data"]["secret"]
    assert setup.data["data"]["qrSvg"]
    assert "otpauth://" in setup.data["data"]["otpauthUrl"]


def test_successful_enrollment_requires_valid_totp(csrf_client):
    admin = create_super_admin(email="enroll-admin@example.com", enroll=False)
    platform_password_login(csrf_client, admin.email)
    _refresh_csrf(csrf_client)
    started = csrf_client.post("/api/v1/platform/auth/mfa/setup/", {}, format="json")
    assert started.status_code == 200
    admin.refresh_from_db()
    assert admin.mfa_enabled is False
    assert TOTPDevice.objects.filter(user=admin, confirmed=True).count() == 0

    device = TOTPDevice.objects.get(user=admin, confirmed=False)
    confirmed = csrf_client.post(
        "/api/v1/platform/auth/mfa/setup/",
        {"code": current_totp(device)},
        format="json",
    )
    assert confirmed.status_code == 200
    assert confirmed.data["data"]["mfaEnabled"] is True
    assert len(confirmed.data["data"]["recoveryCodes"]) == 8
    admin.refresh_from_db()
    assert admin.mfa_enabled is True
    assert RecoveryCode.objects.filter(user=admin).count() == 8
    assert AuditEvent.objects.filter(action="auth.mfa.enabled", actor=admin).exists()
    assert csrf_client.get("/api/v1/platform/dashboard/").status_code == 200


def test_invalid_enrollment_totp_is_rejected(csrf_client):
    admin = create_super_admin(email="invalid-enroll-admin@example.com", enroll=False)
    platform_password_login(csrf_client, admin.email)
    _refresh_csrf(csrf_client)
    started = csrf_client.post("/api/v1/platform/auth/mfa/setup/", {}, format="json")
    assert started.status_code == 200
    invalid = csrf_client.post("/api/v1/platform/auth/mfa/setup/", {"code": "000000"}, format="json")
    assert invalid.status_code == 400
    assert invalid.data["error"]["code"] == "MFA_INVALID"
    admin.refresh_from_db()
    assert admin.mfa_enabled is False
    assert TOTPDevice.objects.filter(user=admin, confirmed=True).count() == 0
    assert csrf_client.get("/api/v1/platform/dashboard/").status_code == 403


def test_enrollment_is_not_activated_before_verification(csrf_client):
    admin = create_super_admin(email="pending-admin@example.com", enroll=False)
    platform_password_login(csrf_client, admin.email)
    _refresh_csrf(csrf_client)
    csrf_client.post("/api/v1/platform/auth/mfa/setup/", {}, format="json")
    admin.refresh_from_db()
    assert admin.mfa_enabled is False
    assert csrf_client.get("/api/v1/platform/dashboard/").status_code == 403


def test_expired_enrollment_must_be_restarted(csrf_client):
    admin = create_super_admin(email="expired-admin@example.com", enroll=False)
    platform_password_login(csrf_client, admin.email)
    _refresh_csrf(csrf_client)
    csrf_client.post("/api/v1/platform/auth/mfa/setup/", {}, format="json")
    device = TOTPDevice.objects.get(user=admin, confirmed=False)
    TOTPDevice.objects.filter(id=device.id).update(created_at=timezone.now() - timedelta(minutes=20))
    expired = csrf_client.post(
        "/api/v1/platform/auth/mfa/setup/",
        {"code": current_totp(device)},
        format="json",
    )
    assert expired.status_code == 400
    assert expired.data["error"]["code"] == "MFA_ENROLLMENT_EXPIRED"
    admin.refresh_from_db()
    assert admin.mfa_enabled is False
    restarted = csrf_client.post("/api/v1/platform/auth/mfa/setup/", {}, format="json")
    assert restarted.status_code == 200
    assert TOTPDevice.objects.filter(user=admin, confirmed=False).count() == 1


def test_enrolled_super_admin_must_verify_mfa(csrf_client):
    admin = create_super_admin(email="challenge-admin@example.com")
    challenge = platform_password_login(csrf_client, admin.email)
    assert challenge.status_code == 200
    assert challenge.data["data"]["mfaRequired"] is True
    assert csrf_client.get("/api/v1/auth/me/").status_code == 401
    assert csrf_client.get("/api/v1/platform/dashboard/").status_code in {401, 403}

    device = TOTPDevice.objects.get(user=admin, confirmed=True)
    token = current_totp(device)
    verified = csrf_client.post(
        "/api/v1/auth/mfa/verify/",
        {"challengeId": challenge.data["data"]["challengeId"], "code": token},
        format="json",
    )
    assert verified.status_code == 200
    _refresh_csrf(csrf_client)
    assert csrf_client.get("/api/v1/platform/dashboard/").status_code == 200

    replay = csrf_client.post(
        "/api/v1/auth/mfa/verify/",
        {"challengeId": challenge.data["data"]["challengeId"], "code": token},
        format="json",
    )
    assert replay.status_code == 400


def test_invalid_login_totp_is_rejected(csrf_client):
    admin = create_super_admin(email="invalid-challenge-admin@example.com")
    challenge = platform_password_login(csrf_client, admin.email)
    invalid = csrf_client.post(
        "/api/v1/auth/mfa/verify/",
        {"challengeId": challenge.data["data"]["challengeId"], "code": "000000"},
        format="json",
    )
    assert invalid.status_code == 400
    assert invalid.data["error"]["code"] == "MFA_INVALID"
    assert csrf_client.get("/api/v1/platform/dashboard/").status_code in {401, 403}


def test_recovery_code_completes_enrolled_super_admin_login(csrf_client):
    admin = create_super_admin(email="recovery-admin@example.com", enroll=False)
    platform_password_login(csrf_client, admin.email)
    _refresh_csrf(csrf_client)
    csrf_client.post("/api/v1/platform/auth/mfa/setup/", {}, format="json")
    device = TOTPDevice.objects.get(user=admin, confirmed=False)
    confirmed = csrf_client.post(
        "/api/v1/platform/auth/mfa/setup/",
        {"code": current_totp(device)},
        format="json",
    )
    recovery = confirmed.data["data"]["recoveryCodes"][0]
    csrf_client.post("/api/v1/auth/logout/", {}, format="json")
    _refresh_csrf(csrf_client)

    challenge = platform_password_login(csrf_client, admin.email)
    verified = csrf_client.post(
        "/api/v1/auth/mfa/verify/",
        {"challengeId": challenge.data["data"]["challengeId"], "code": recovery},
        format="json",
    )
    assert verified.status_code == 200
    _refresh_csrf(csrf_client)
    assert csrf_client.get("/api/v1/platform/dashboard/").status_code == 200
    assert AuditEvent.objects.filter(action="auth.mfa.enabled", actor=admin).exists()

    csrf_client.post("/api/v1/auth/logout/", {}, format="json")
    reused = platform_password_login(csrf_client, admin.email)
    rejected = csrf_client.post(
        "/api/v1/auth/mfa/verify/",
        {"challengeId": reused.data["data"]["challengeId"], "code": recovery},
        format="json",
    )
    assert rejected.status_code == 400


def test_studio_user_cannot_use_super_admin_mfa_enrollment(csrf_client):
    owner = create_user(email="studio-mfa@example.com")
    login(csrf_client, owner.email)
    _refresh_csrf(csrf_client)
    denied = csrf_client.post("/api/v1/platform/auth/mfa/setup/", {}, format="json")
    assert denied.status_code == 403
    studio_setup = csrf_client.post("/api/v1/auth/mfa/setup/", {}, format="json")
    assert studio_setup.status_code == 200
    assert studio_setup.data["data"]["secret"]


def test_super_admin_cannot_use_studio_mfa_setup_endpoint(csrf_client):
    admin = create_super_admin(email="platform-setup-admin@example.com", enroll=False)
    platform_password_login(csrf_client, admin.email)
    _refresh_csrf(csrf_client)
    denied = csrf_client.post("/api/v1/auth/mfa/setup/", {}, format="json")
    assert denied.status_code == 403


def test_django_staff_and_superuser_cannot_bypass_platform_mfa(csrf_client):
    staff = User.objects.create_user(
        email="staff-admin@example.com",
        password=PASSWORD,
        full_name="Staff Admin",
        terms_version="v4",
    )
    staff.is_staff = True
    staff.email_verified_at = timezone.now()
    staff.save(update_fields=["is_staff", "email_verified_at"])
    denied_staff = platform_password_login(csrf_client, staff.email)
    assert denied_staff.status_code == 403
    login(csrf_client, staff.email)
    _refresh_csrf(csrf_client)
    assert csrf_client.get("/api/v1/platform/dashboard/").status_code == 403
    staff_setup = csrf_client.post("/api/v1/platform/auth/mfa/setup/", {}, format="json")
    assert staff_setup.status_code == 403
    csrf_client.post("/api/v1/auth/logout/", {}, format="json")
    _refresh_csrf(csrf_client)

    superuser = User.objects.create_superuser(
        email="django-root@example.com",
        password=PASSWORD,
        full_name="Django Root",
    )
    superuser.email_verified_at = timezone.now()
    superuser.save(update_fields=["email_verified_at"])
    denied_root = platform_password_login(csrf_client, superuser.email)
    assert denied_root.status_code == 403
    login(csrf_client, superuser.email)
    _refresh_csrf(csrf_client)
    assert csrf_client.get("/api/v1/platform/dashboard/").status_code == 403
    setup = csrf_client.post("/api/v1/platform/auth/mfa/setup/", {}, format="json")
    assert setup.status_code == 403


def test_mfa_setup_requires_csrf_and_session(verified_user):
    client = APIClient(enforce_csrf_checks=True)
    unauthenticated = client.post("/api/v1/platform/auth/mfa/setup/", {}, format="json")
    assert unauthenticated.status_code in {401, 403}

    admin = create_super_admin(email="csrf-admin@example.com", enroll=False)
    csrf_client = APIClient(enforce_csrf_checks=True)
    csrf_client.get("/api/v1/auth/csrf/")
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    login_response = csrf_client.post(
        "/api/v1/platform/auth/login/",
        {"email": admin.email, "password": PASSWORD, "rememberMe": False},
        format="json",
    )
    assert login_response.status_code == 200
    csrf_client.credentials()
    missing_csrf = csrf_client.post("/api/v1/platform/auth/mfa/setup/", {}, format="json")
    assert missing_csrf.status_code == 403


def test_enrolled_super_admin_cannot_restart_enrollment(csrf_client):
    admin = create_super_admin(email="already-enrolled@example.com")
    assert platform_login(csrf_client, admin.email).status_code == 200
    restarted = csrf_client.post("/api/v1/platform/auth/mfa/setup/", {}, format="json")
    assert restarted.status_code == 409
    assert restarted.data["error"]["code"] == "MFA_ALREADY_ENABLED"


def test_existing_studio_login_still_works_without_mfa(csrf_client, verified_user):
    response = login(csrf_client, verified_user.email)
    assert response.status_code == 200
    assert response.data["data"]["mfaRequired"] is False
    assert csrf_client.get("/api/v1/auth/me/").status_code == 200
