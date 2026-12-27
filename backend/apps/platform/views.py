from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView

from apps.common.exceptions import ApiError
from apps.common.pagination import StandardPagination
from apps.common.responses import success_response
from apps.identity import services as identity_services
from apps.identity.serializers import LoginSerializer
from apps.platform import services
from apps.platform.permissions import IsSuperAdmin
from apps.platform.serializers import StudioStatusSerializer
from rest_framework.throttling import AnonRateThrottle
from rest_framework import status


class AuthThrottle(AnonRateThrottle):
    scope = "auth"


class PlatformLoginView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AuthThrottle]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = identity_services.login_user(
            email=serializer.validated_data["email"],
            password=serializer.validated_data["password"],
            remember_me=serializer.validated_data.get("rememberMe", False),
            request=request,
        )
        if data.get("mfaRequired"):
            return success_response(request, data)
        if not request.user.is_super_admin:
            identity_services.logout_user(request)
            raise ApiError("FORBIDDEN", "This account cannot access the platform console.", status.HTTP_403_FORBIDDEN)
        data["user"] = identity_services.serialize_user(request.user)
        return success_response(request, data)


class PlatformDashboardView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        return success_response(request, services.dashboard_summary())


class PlatformStudioListView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        queryset = services.list_studios(
            query=(request.query_params.get("q") or "").strip(),
            status_filter=(request.query_params.get("status") or "").strip(),
        )
        paginator = StandardPagination()
        page = paginator.paginate_queryset(queryset, request, view=self)
        payload = [services.serialize_studio(item) for item in page]
        return paginator.get_paginated_response(payload)


class PlatformStudioDetailView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request, studio_id):
        organization = services.get_studio(studio_id)
        return success_response(request, services.serialize_studio(organization, include_detail=True))


class PlatformStudioStatusView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def post(self, request, studio_id):
        serializer = StudioStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = services.change_studio_status(
            studio_id=studio_id,
            new_status=serializer.validated_data["status"],
            reason=serializer.validated_data["reason"],
            actor=request.user,
            request=request,
        )
        return success_response(request, data)


class PlatformSubscriptionView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        return success_response(request, services.subscription_overview())


class PlatformSettingsView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        return success_response(request, services.platform_settings())


class PlatformReportsView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        return success_response(request, services.platform_reports())
