from datetime import timedelta

import base64
import io

import qrcode
import qrcode.image.svg
from django.conf import settings
from django.contrib.auth import authenticate, login, logout, update_session_auth_hash
from django.contrib.auth.password_validation import validate_password
from django.contrib.sessions.models import Session
from django.db import transaction
from django.utils import timezone
from django_otp.plugins.otp_totp.models import TOTPDevice
from rest_framework import status

from apps.audit.services import client_ip, record_event
from apps.common.exceptions import ApiError
from apps.common.tokens import generate_token, hash_token
from apps.identity.emails import queue_email
from apps.identity.models import (
    EmailVerificationToken,
    MfaChallenge,
    PasswordResetToken,
    RecoveryCode,
    User,
    UserSession,
)


GENERIC_AUTH_ERROR = "Invalid email or password."
GENERIC_REGISTER_MESSAGE = "If this email can be registered, a verification message will be sent."
GENERIC_RESET_MESSAGE = "If an account exists for that email, a reset message will be sent."


def serialize_user(user):
    return {
        "id": str(user.id),
        "email": user.email,
        "name": user.full_name,
        "emailVerified": user.is_email_verified,
        "mfaEnabled": user.mfa_enabled,
        "platformRole": user.platform_role or None,
        "identityKind": user.identity_kind or None,
        "createdAt": user.created_at.isoformat().replace("+00:00", "Z"),
    }


def _issue_email_token(user):
    EmailVerificationToken.objects.filter(user=user, used_at__isnull=True).update(used_at=timezone.now())
    raw = generate_token()
    EmailVerificationToken.objects.create(
        user=user,
        token_hash=hash_token(raw),
        expires_at=timezone.now() + timedelta(hours=settings.EMAIL_VERIFICATION_TTL_HOURS),
    )
    verify_url = f"{settings.FRONTEND_ORIGIN}/auth/verify-email?token={raw}"
    queue_email(
        "Verify your InkBase Pro email",
        f"Verify your email to continue studio setup:\n\n{verify_url}\n\nThis link expires in 24 hours.",
        user.email,
    )
    return raw


def register_user(*, name, email, password, terms_version, request):
    existing = User.objects.filter(email=email).first()
    if existing:
        record_event(action="auth.register.duplicate", request=request, metadata={"email": email})
        return {"message": GENERIC_REGISTER_MESSAGE}

    with transaction.atomic():
        user = User.objects.create_user(
            email=email,
            password=password,
            full_name=name.strip(),
            terms_version=terms_version,
        )
        _issue_email_token(user)
        record_event(action="auth.register", request=request, actor=user, metadata={"email": user.email})
    return {"message": GENERIC_REGISTER_MESSAGE, "email": user.email}


def resend_verification(*, email, request):
    user = User.objects.filter(email=email).first()
    if user and not user.is_email_verified:
        latest = user.email_verification_tokens.order_by("-created_at").first()
        if latest and (timezone.now() - latest.created_at).total_seconds() < settings.RESEND_COOLDOWN_SECONDS:
            raise ApiError("RATE_LIMITED", "Too many attempts; try later.", status.HTTP_429_TOO_MANY_REQUESTS)
        _issue_email_token(user)
        record_event(action="auth.verify.resend", request=request, actor=user)
    return {"message": "If this email still needs verification, a new message will be sent."}


def verify_email(*, token, request):
    token_hash = hash_token(token)
    record = EmailVerificationToken.objects.select_related("user").filter(token_hash=token_hash).first()
    if record is None or record.is_used or record.is_expired():
        raise ApiError("TOKEN_INVALID", "This verification link is invalid or has expired.", status.HTTP_400_BAD_REQUEST)
    with transaction.atomic():
        record.used_at = timezone.now()
        record.save(update_fields=["used_at"])
        record.user.mark_verified()
        record_event(action="auth.email.verified", request=request, actor=record.user)
    return serialize_user(record.user)


def _track_session(request, user, remember_me):
    if not request.session.session_key:
        request.session.save()
    if remember_me:
        request.session.set_expiry(settings.REMEMBER_ME_SESSION_AGE)
    else:
        request.session.set_expiry(settings.SESSION_COOKIE_AGE)
    UserSession.objects.update_or_create(
        session_key=request.session.session_key,
        defaults={
            "user": user,
            "user_agent": (request.META.get("HTTP_USER_AGENT") or "")[:255],
            "ip_address": client_ip(request),
            "remember_me": remember_me,
            "revoked_at": None,
        },
    )


def complete_login(request, user, remember_me=False):
    login(request, user, backend="django.contrib.auth.backends.ModelBackend")
    _track_session(request, user, remember_me)
    record_event(action="auth.login", request=request, actor=user)
    payload = {
        "mfaRequired": False,
        "user": serialize_user(user),
    }
    if user.is_super_admin and not user.mfa_enabled:
        payload["mfaEnrollmentRequired"] = True
        record_event(action="auth.mfa.enrollment.required", request=request, actor=user)
    return payload


def login_user(*, email, password, remember_me, request):
    user = authenticate(request, username=email, password=password)
    if user is None:
        record_event(action="auth.login.failed", request=request, metadata={"email": email})
        raise ApiError("AUTH_INVALID", GENERIC_AUTH_ERROR, status.HTTP_401_UNAUTHORIZED)
    if not user.is_active:
        raise ApiError("AUTH_LOCKED", "This account is locked. Reset the password or try later.", status.HTTP_423_LOCKED)
    if not user.is_email_verified:
        raise ApiError("EMAIL_UNVERIFIED", "Verify your email before signing in.", status.HTTP_403_FORBIDDEN)
    if user.mfa_enabled:
        challenge = MfaChallenge.objects.create(
            user=user,
            remember_me=remember_me,
            expires_at=timezone.now() + timedelta(seconds=settings.MFA_CHALLENGE_TTL_SECONDS),
        )
        record_event(action="auth.mfa.challenge", request=request, actor=user)
        return {"mfaRequired": True, "challengeId": str(challenge.id)}
    return complete_login(request, user, remember_me)


def logout_user(request):
    user = request.user if request.user.is_authenticated else None
    session_key = request.session.session_key
    if session_key:
        UserSession.objects.filter(session_key=session_key, revoked_at__isnull=True).update(revoked_at=timezone.now())
    logout(request)
    if user:
        record_event(action="auth.logout", request=request, actor=user)
    return {"message": "Signed out."}


def request_password_reset(*, email, request):
    user = User.objects.filter(email=email, is_active=True).first()
    if user:
        PasswordResetToken.objects.filter(user=user, used_at__isnull=True).update(used_at=timezone.now())
        raw = generate_token()
        PasswordResetToken.objects.create(
            user=user,
            token_hash=hash_token(raw),
            expires_at=timezone.now() + timedelta(hours=settings.PASSWORD_RESET_TTL_HOURS),
        )
        reset_url = f"{settings.FRONTEND_ORIGIN}/auth/reset-password?token={raw}"
        queue_email(
            "Reset your InkBase Pro password",
            f"Reset your password using this one-time link:\n\n{reset_url}\n\nThis link expires in 1 hour.",
            user.email,
        )
        record_event(action="auth.password.reset.requested", request=request, actor=user)
    return {"message": GENERIC_RESET_MESSAGE}


def confirm_password_reset(*, token, new_password, request):
    record = PasswordResetToken.objects.select_related("user").filter(token_hash=hash_token(token)).first()
    if record is None or record.is_used or record.is_expired():
        raise ApiError("TOKEN_INVALID", "This reset link is invalid or has expired.", status.HTTP_400_BAD_REQUEST)
    with transaction.atomic():
        record.used_at = timezone.now()
        record.save(update_fields=["used_at"])
        record.user.set_password(new_password)
        record.user.save(update_fields=["password", "updated_at"])
        revoke_all_sessions(record.user)
        record_event(action="auth.password.reset.completed", request=request, actor=record.user)
    return {"message": "Password updated. Sign in with the new password."}


def change_password(*, user, current_password, new_password, request):
    if not user.check_password(current_password):
        raise ApiError("AUTH_INVALID", GENERIC_AUTH_ERROR, status.HTTP_401_UNAUTHORIZED)
    validate_password(new_password, user)
    user.set_password(new_password)
    user.save(update_fields=["password", "updated_at"])
    update_session_auth_hash(request, user)
    revoke_all_sessions(user, keep_session_key=request.session.session_key)
    record_event(action="auth.password.changed", request=request, actor=user)
    return {"message": "Password updated."}


def revoke_all_sessions(user, keep_session_key=None):
    sessions = UserSession.objects.filter(user=user, revoked_at__isnull=True)
    if keep_session_key:
        sessions = sessions.exclude(session_key=keep_session_key)
    keys = list(sessions.values_list("session_key", flat=True))
    sessions.update(revoked_at=timezone.now())
    Session.objects.filter(session_key__in=keys).delete()


def list_sessions(user, current_session_key):
    rows = []
    for item in user.tracked_sessions.filter(revoked_at__isnull=True).order_by("-last_seen_at"):
        rows.append(
            {
                "id": str(item.id),
                "current": item.session_key == current_session_key,
                "userAgent": item.user_agent,
                "ipAddress": item.ip_address,
                "rememberMe": item.remember_me,
                "createdAt": item.created_at.isoformat().replace("+00:00", "Z"),
                "lastSeenAt": item.last_seen_at.isoformat().replace("+00:00", "Z"),
            }
        )
    return rows


def revoke_session(*, user, session_id, request):
    tracked = UserSession.objects.filter(user=user, id=session_id, revoked_at__isnull=True).first()
    if tracked is None:
        raise ApiError("NOT_FOUND", "Session not found.", status.HTTP_404_NOT_FOUND)
    tracked.revoked_at = timezone.now()
    tracked.save(update_fields=["revoked_at"])
    Session.objects.filter(session_key=tracked.session_key).delete()
    record_event(action="auth.session.revoked", request=request, actor=user, metadata={"sessionId": str(session_id)})
    return {"message": "Session revoked."}


def _manual_totp_secret(device):
    return base64.b32encode(device.bin_key).decode("ascii").rstrip("=")


def _totp_qr_svg(otpauth_url):
    image = qrcode.make(
        otpauth_url,
        image_factory=qrcode.image.svg.SvgPathImage,
        box_size=6,
        border=2,
    )
    buffer = io.BytesIO()
    image.save(buffer)
    return buffer.getvalue().decode("utf-8")


def start_mfa_setup(user, request=None):
    if user.mfa_enabled:
        raise ApiError("MFA_ALREADY_ENABLED", "Multi-factor authentication is already enabled.", status.HTTP_409_CONFLICT)
    TOTPDevice.objects.filter(user=user, confirmed=False).delete()
    device = TOTPDevice.objects.create(user=user, name="default", confirmed=False)
    if request is not None:
        record_event(action="auth.mfa.enrollment.started", request=request, actor=user)
    otpauth_url = device.config_url
    return {
        "secret": _manual_totp_secret(device),
        "otpauthUrl": otpauth_url,
        "qrSvg": _totp_qr_svg(otpauth_url),
        "expiresInSeconds": settings.MFA_ENROLLMENT_TTL_SECONDS,
    }


def _replace_recovery_codes(user):
    RecoveryCode.objects.filter(user=user).delete()
    raw_codes = []
    for _ in range(8):
        raw = generate_token()[:10]
        raw_codes.append(raw)
        RecoveryCode.objects.create(user=user, code_hash=hash_token(raw))
    return raw_codes


def confirm_mfa_setup(*, user, code, request):
    if user.mfa_enabled:
        raise ApiError("MFA_ALREADY_ENABLED", "Multi-factor authentication is already enabled.", status.HTTP_409_CONFLICT)
    device = TOTPDevice.objects.filter(user=user, confirmed=False).order_by("-id").first()
    if device is None:
        raise ApiError("MFA_INVALID", "The authentication code is invalid.", status.HTTP_400_BAD_REQUEST)
    expires_at = device.created_at + timedelta(seconds=settings.MFA_ENROLLMENT_TTL_SECONDS)
    if timezone.now() >= expires_at:
        TOTPDevice.objects.filter(user=user, confirmed=False).delete()
        record_event(action="auth.mfa.enrollment.expired", request=request, actor=user)
        raise ApiError(
            "MFA_ENROLLMENT_EXPIRED",
            "This MFA setup expired. Start enrollment again.",
            status.HTTP_400_BAD_REQUEST,
        )
    if not device.verify_token(code.strip()):
        record_event(action="auth.mfa.failed", request=request, actor=user)
        raise ApiError("MFA_INVALID", "The authentication code is invalid.", status.HTTP_400_BAD_REQUEST)
    device.confirmed = True
    device.save(update_fields=["confirmed"])
    user.mfa_enabled = True
    user.save(update_fields=["mfa_enabled", "updated_at"])
    codes = _replace_recovery_codes(user)
    record_event(action="auth.mfa.enabled", request=request, actor=user)
    return {"mfaEnabled": True, "recoveryCodes": codes}


def _consume_recovery_code(user, code):
    record = RecoveryCode.objects.filter(user=user, code_hash=hash_token(code.strip()), used_at__isnull=True).first()
    if record is None:
        return False
    record.used_at = timezone.now()
    record.save(update_fields=["used_at"])
    return True


def verify_mfa(*, challenge_id, code, request):
    challenge = MfaChallenge.objects.select_related("user").filter(id=challenge_id).first()
    if challenge is None or not challenge.is_open():
        raise ApiError("MFA_CHALLENGE_INVALID", "This authentication challenge is invalid or has expired.", status.HTTP_400_BAD_REQUEST)
    user = challenge.user
    device = TOTPDevice.objects.filter(user=user, confirmed=True).first()
    valid = bool(device and device.verify_token(code.strip()))
    if not valid:
        valid = _consume_recovery_code(user, code)
    if not valid:
        record_event(action="auth.mfa.failed", request=request, actor=user)
        raise ApiError("MFA_INVALID", "The authentication code is invalid.", status.HTTP_400_BAD_REQUEST)
    challenge.consumed_at = timezone.now()
    challenge.save(update_fields=["consumed_at"])
    return complete_login(request, user, challenge.remember_me)
