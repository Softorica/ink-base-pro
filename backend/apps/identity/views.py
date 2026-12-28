from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from apps.common.exceptions import ApiError
from apps.common.responses import success_response
from apps.identity import services
from apps.identity.serializers import (
    EmailSerializer,
    LoginSerializer,
    MfaSetupConfirmSerializer,
    MfaVerifySerializer,
    PasswordChangeSerializer,
    PasswordResetConfirmSerializer,
    RegisterSerializer,
    TokenSerializer,
)


class AuthThrottle(AnonRateThrottle):
    scope = "auth"


class CsrfView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    @method_decorator(ensure_csrf_cookie)
    def get(self, request):
        return success_response(request, {"csrfToken": get_token(request)})


class RegisterView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AuthThrottle]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = services.register_user(
            name=serializer.validated_data["name"],
            email=serializer.validated_data["email"],
            password=serializer.validated_data["password"],
            terms_version=serializer.validated_data["termsVersion"],
            request=request,
        )
        return success_response(request, data, status=201)


class VerifyEmailView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AuthThrottle]

    def post(self, request):
        serializer = TokenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return success_response(request, services.verify_email(token=serializer.validated_data["token"], request=request))


class ResendVerificationView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AuthThrottle]

    def post(self, request):
        serializer = EmailSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return success_response(request, services.resend_verification(email=serializer.validated_data["email"], request=request))


class LoginView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AuthThrottle]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = services.login_user(
            email=serializer.validated_data["email"],
            password=serializer.validated_data["password"],
            remember_me=serializer.validated_data.get("rememberMe", False),
            request=request,
        )
        return success_response(request, data)


class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        return success_response(request, services.logout_user(request))


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from apps.tenancy.services import serialize_memberships

        payload = services.serialize_user(request.user)
        payload["memberships"] = serialize_memberships(request.user)
        payload["activeOrganizationId"] = request.session.get("active_organization_id")
        from apps.platform.support import current_impersonation, serialize_impersonation

        session = current_impersonation(request)
        payload["impersonation"] = serialize_impersonation(session) if session else None
        return success_response(request, payload)


class PasswordResetView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AuthThrottle]

    def post(self, request):
        serializer = EmailSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return success_response(request, services.request_password_reset(email=serializer.validated_data["email"], request=request))


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AuthThrottle]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return success_response(
            request,
            services.confirm_password_reset(
                token=serializer.validated_data["token"],
                new_password=serializer.validated_data["newPassword"],
                request=request,
            ),
        )


class PasswordChangeView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = PasswordChangeSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        return success_response(
            request,
            services.change_password(
                user=request.user,
                current_password=serializer.validated_data["currentPassword"],
                new_password=serializer.validated_data["newPassword"],
                request=request,
            ),
        )


class SessionListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return success_response(request, services.list_sessions(request.user, request.session.session_key))


class SessionRevokeView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, session_id):
        return success_response(request, services.revoke_session(user=request.user, session_id=session_id, request=request))


class MfaSetupView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [AuthThrottle]

    def post(self, request):
        if request.user.is_super_admin:
            raise ApiError(
                "FORBIDDEN",
                "Super Admin MFA enrollment uses the platform enrollment flow.",
                status.HTTP_403_FORBIDDEN,
            )
        if request.data.get("code"):
            serializer = MfaSetupConfirmSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            return success_response(
                request,
                services.confirm_mfa_setup(user=request.user, code=serializer.validated_data["code"], request=request),
            )
        return success_response(request, services.start_mfa_setup(request.user, request=request))


class MfaVerifyView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AuthThrottle]

    def post(self, request):
        serializer = MfaVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return success_response(
            request,
            services.verify_mfa(
                challenge_id=serializer.validated_data["challengeId"],
                code=serializer.validated_data["code"],
                request=request,
            ),
        )


class AxesLockedMixin:
    def handle_exception(self, exc):
        return super().handle_exception(exc)
