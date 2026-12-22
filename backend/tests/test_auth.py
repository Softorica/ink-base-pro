from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core import mail
from django.utils import timezone
from django_otp.plugins.otp_totp.models import TOTPDevice
from rest_framework.test import APIClient

from apps.common.tokens import hash_token
from apps.identity.models import EmailVerificationToken, PasswordResetToken, UserSession
from tests.conftest import PASSWORD, create_user, latest_mail_token, login

User = get_user_model()


def test_register_creates_pending_user_and_sends_email(csrf_client):
    response = csrf_client.post(
        "/api/v1/auth/register/",
        {
            "name": "Ava Ink",
            "email": "ava@example.com",
            "password": PASSWORD,
            "confirmPassword": PASSWORD,
            "termsVersion": "v4",
        },
        format="json",
    )
    assert response.status_code == 201
    user = User.objects.get(email="ava@example.com")
    assert user.email_verified_at is None
    assert user.password != PASSWORD
    assert mail.outbox
    assert "token=" in mail.outbox[-1].body


def test_duplicate_email_does_not_create_second_user(csrf_client):
    create_user(email="ava@example.com", verified=False)
    response = csrf_client.post(
        "/api/v1/auth/register/",
        {
            "name": "Ava Ink",
            "email": "ava@example.com",
            "password": PASSWORD,
            "termsVersion": "v4",
        },
        format="json",
    )
    assert response.status_code == 201
    assert User.objects.filter(email="ava@example.com").count() == 1
    assert "If this email can be registered" in response.data["data"]["message"]


def test_login_with_correct_credentials(csrf_client, verified_user):
    response = login(csrf_client, verified_user.email)
    assert response.status_code == 200
    assert response.data["data"]["mfaRequired"] is False
    me = csrf_client.get("/api/v1/auth/me/")
    assert me.status_code == 200
    assert me.data["data"]["email"] == verified_user.email


def test_login_with_incorrect_credentials_is_generic(csrf_client, verified_user):
    response = login(csrf_client, verified_user.email, password="WrongPassword123")
    assert response.status_code == 401
    assert response.data["error"]["code"] == "AUTH_INVALID"
    assert response.data["error"]["message"] == "Invalid email or password."


def test_email_verification_marks_user_verified(csrf_client):
    user = create_user(email="new@example.com", verified=False)
    raw = "fresh-verify-token"
    EmailVerificationToken.objects.create(
        user=user,
        token_hash=hash_token(raw),
        expires_at=timezone.now() + timedelta(hours=2),
    )
    response = csrf_client.post("/api/v1/auth/verify-email/", {"token": raw}, format="json")
    assert response.status_code == 200
    user.refresh_from_db()
    assert user.is_email_verified


def test_password_reset_token_expires_and_cannot_be_reused(csrf_client, verified_user):
    csrf_client.post("/api/v1/auth/password-reset/", {"email": verified_user.email}, format="json")
    raw = latest_mail_token()
    expired = PasswordResetToken.objects.get(user=verified_user, used_at__isnull=True)
    expired.expires_at = timezone.now() - timedelta(minutes=1)
    expired.save(update_fields=["expires_at"])
    expired_response = csrf_client.post(
        "/api/v1/auth/password-reset/confirm/",
        {"token": raw, "newPassword": "NewCorrectHorse1"},
        format="json",
    )
    assert expired_response.status_code == 400

    csrf_client.post("/api/v1/auth/password-reset/", {"email": verified_user.email}, format="json")
    raw = latest_mail_token()
    first = csrf_client.post(
        "/api/v1/auth/password-reset/confirm/",
        {"token": raw, "newPassword": "NewCorrectHorse1"},
        format="json",
    )
    assert first.status_code == 200
    second = csrf_client.post(
        "/api/v1/auth/password-reset/confirm/",
        {"token": raw, "newPassword": "AnotherHorse123"},
        format="json",
    )
    assert second.status_code == 400


def test_logout_invalidates_session(authed_client):
    response = authed_client.post("/api/v1/auth/logout/", {}, format="json")
    assert response.status_code == 200
    me = authed_client.get("/api/v1/auth/me/")
    assert me.status_code == 401
    assert UserSession.objects.filter(revoked_at__isnull=False).exists()


def test_mfa_verification_completes_login(csrf_client, verified_user):
    device = TOTPDevice.objects.create(user=verified_user, name="default", confirmed=True)
    verified_user.mfa_enabled = True
    verified_user.save(update_fields=["mfa_enabled"])
    challenge = login(csrf_client, verified_user.email)
    assert challenge.status_code == 200
    assert challenge.data["data"]["mfaRequired"] is True
    code = device.token() if hasattr(device, "token") else None
    from django_otp.oath import totp

    token = f"{totp(device.bin_key):06d}"
    verify = csrf_client.post(
        "/api/v1/auth/mfa/verify/",
        {"challengeId": challenge.data["data"]["challengeId"], "code": token},
        format="json",
    )
    assert verify.status_code == 200
    me = csrf_client.get("/api/v1/auth/me/")
    assert me.status_code == 200


def test_unauthorized_me_is_rejected(api_client):
    response = api_client.get("/api/v1/auth/me/")
    assert response.status_code == 401
    assert response.data["error"]["code"] == "AUTH_REQUIRED"


def test_csrf_is_required_for_login(verified_user):
    client = APIClient(enforce_csrf_checks=True)
    response = client.post(
        "/api/v1/auth/login/",
        {"email": verified_user.email, "password": PASSWORD},
        format="json",
    )
    assert response.status_code == 403
