from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView

from apps.common.exceptions import ApiError
from apps.common.pagination import StandardPagination
from apps.common.responses import success_response
from apps.identity import services as identity_services
from apps.identity.serializers import LoginSerializer, MfaSetupConfirmSerializer
from apps.platform import audit, billing, connect, flags, health, incidents, services, support
from apps.platform.permissions import IsSuperAdmin, IsSuperAdminIdentity
from apps.platform.serializers import (
    FeatureFlagUpdateSerializer,
    ImpersonationEndSerializer,
    IncidentCreateSerializer,
    IncidentUpdateSerializer,
    ImpersonationStartSerializer,
    PlanWriteSerializer,
    StudioStatusSerializer,
    SubscriptionStatusSerializer,
    SupportFlagClearSerializer,
    SupportFlagCreateSerializer,
    SupportTicketCreateSerializer,
    SupportTicketUpdateSerializer,
    RecoveryUpdateSerializer,
    TrialPlanChangeSerializer,
    TrialStartSerializer,
)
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
        if not request.user.is_authenticated or not request.user.is_super_admin:
            identity_services.logout_user(request)
            raise ApiError("FORBIDDEN", "This account cannot access the platform console.", status.HTTP_403_FORBIDDEN)
        data["user"] = identity_services.serialize_user(request.user)
        if not request.user.mfa_enabled:
            data["mfaEnrollmentRequired"] = True
        return success_response(request, data)


class PlatformMfaSetupView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdminIdentity]
    throttle_classes = [AuthThrottle]

    def post(self, request):
        if request.data.get("code"):
            serializer = MfaSetupConfirmSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            return success_response(
                request,
                identity_services.confirm_mfa_setup(
                    user=request.user,
                    code=serializer.validated_data["code"],
                    request=request,
                ),
            )
        return success_response(request, identity_services.start_mfa_setup(request.user, request=request))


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


class PlatformPlanListCreateView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        return success_response(request, billing.list_plans())

    def post(self, request):
        serializer = PlanWriteSerializer(data=request.data, context={"creating": True})
        serializer.is_valid(raise_exception=True)
        data = billing.create_plan(data=serializer.validated_data, actor=request.user, request=request)
        return success_response(request, data, status=201)


class PlatformPlanDetailView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def patch(self, request, plan_id):
        serializer = PlanWriteSerializer(data=request.data, context={"creating": False})
        serializer.is_valid(raise_exception=True)
        data = billing.update_plan(
            plan_id=plan_id,
            data=serializer.validated_data,
            actor=request.user,
            request=request,
        )
        return success_response(request, data)


class PlatformSubscriptionRecordListCreateView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        queryset = billing.list_subscriptions(
            query=(request.query_params.get("q") or "").strip(),
            status_filter=(request.query_params.get("status") or "").strip(),
        )
        paginator = StandardPagination()
        page = paginator.paginate_queryset(queryset, request, view=self)
        payload = [billing.serialize_subscription(item) for item in page]
        return paginator.get_paginated_response(payload)

    def post(self, request):
        serializer = TrialStartSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = billing.start_trial(
            organization_id=serializer.validated_data["organizationId"],
            plan_id=serializer.validated_data["planId"],
            trial_ends_at=serializer.validated_data["trialEndsAt"],
            billing_email=serializer.validated_data.get("billingEmail") or "",
            reason=serializer.validated_data["reason"],
            actor=request.user,
            request=request,
        )
        return success_response(request, data, status=201)


class PlatformSubscriptionRecordDetailView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request, subscription_id):
        subscription = billing.get_subscription(subscription_id)
        return success_response(request, billing.serialize_subscription(subscription, include_detail=True))


class PlatformSubscriptionStatusView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def post(self, request, subscription_id):
        serializer = SubscriptionStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = billing.change_subscription_status(
            subscription_id=subscription_id,
            new_status=serializer.validated_data["status"],
            reason=serializer.validated_data["reason"],
            actor=request.user,
            request=request,
        )
        return success_response(request, data)


class PlatformSubscriptionPlanChangeView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def post(self, request, subscription_id):
        serializer = TrialPlanChangeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = billing.change_trial_plan(
            subscription_id=subscription_id,
            plan_id=serializer.validated_data["planId"],
            reason=serializer.validated_data["reason"],
            actor=request.user,
            request=request,
        )
        return success_response(request, data)


class PlatformBillingInvoiceListView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        queryset = billing.list_invoices()
        paginator = StandardPagination()
        page = paginator.paginate_queryset(queryset, request, view=self)
        payload = [billing.serialize_invoice(item) for item in page]
        return paginator.get_paginated_response(payload)


class PlatformSupportOverviewView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        return success_response(request, support.support_overview())


class PlatformSupportTicketListCreateView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        queryset = support.list_tickets(
            query=(request.query_params.get("q") or "").strip(),
            status_filter=(request.query_params.get("status") or "").strip(),
        )
        paginator = StandardPagination()
        page = paginator.paginate_queryset(queryset, request, view=self)
        return paginator.get_paginated_response([support.serialize_ticket(item) for item in page])

    def post(self, request):
        serializer = SupportTicketCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = support.create_ticket(
            organization_id=serializer.validated_data.get("organizationId"),
            subject=serializer.validated_data["subject"],
            details=serializer.validated_data.get("details") or "",
            reason=serializer.validated_data["reason"],
            actor=request.user,
            request=request,
        )
        return success_response(request, data, status=201)


class PlatformSupportTicketUpdateView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def post(self, request, ticket_id):
        serializer = SupportTicketUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = support.update_ticket(
            ticket_id=ticket_id,
            new_status=serializer.validated_data["status"],
            reason=serializer.validated_data["reason"],
            actor=request.user,
            request=request,
        )
        return success_response(request, data)


class PlatformSupportFlagListCreateView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        queryset = support.list_flags(active_only=(request.query_params.get("active") == "1"))
        paginator = StandardPagination()
        page = paginator.paginate_queryset(queryset, request, view=self)
        return paginator.get_paginated_response([support.serialize_flag(item) for item in page])

    def post(self, request):
        serializer = SupportFlagCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = support.create_flag(
            organization_id=serializer.validated_data["organizationId"],
            label=serializer.validated_data["label"],
            details=serializer.validated_data.get("details") or "",
            severity=serializer.validated_data["severity"],
            reason=serializer.validated_data["reason"],
            actor=request.user,
            request=request,
        )
        return success_response(request, data, status=201)


class PlatformSupportFlagClearView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def post(self, request, flag_id):
        serializer = SupportFlagClearSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = support.clear_flag(
            flag_id=flag_id,
            reason=serializer.validated_data["reason"],
            actor=request.user,
            request=request,
        )
        return success_response(request, data)


class PlatformImpersonationStartView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def post(self, request):
        serializer = ImpersonationStartSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = support.start_impersonation(
            organization_id=serializer.validated_data["organizationId"],
            user_id=serializer.validated_data["userId"],
            reason=serializer.validated_data["reason"],
            confirmed=serializer.validated_data["confirmed"],
            actor=request.user,
            request=request,
        )
        return success_response(request, data, status=201)


class PlatformImpersonationEndView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ImpersonationEndSerializer(data=request.data or {})
        serializer.is_valid(raise_exception=True)
        data = support.end_impersonation(request=request, reason=serializer.validated_data.get("reason") or "Support session ended.")
        return success_response(request, data)


class PlatformFeatureFlagListView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        return success_response(request, flags.list_flags())


class PlatformFeatureFlagUpdateView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def post(self, request, flag_id):
        serializer = FeatureFlagUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = flags.update_flag(
            flag_id=flag_id,
            enabled=serializer.validated_data["enabled"],
            reason=serializer.validated_data["reason"],
            actor=request.user,
            request=request,
        )
        return success_response(request, data)


class PlatformIncidentOverviewView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        return success_response(request, incidents.incident_overview())


class PlatformIncidentListCreateView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        queryset = incidents.list_incidents(
            query=(request.query_params.get("q") or "").strip(),
            status_filter=(request.query_params.get("status") or "").strip(),
            category=(request.query_params.get("category") or "").strip(),
        )
        paginator = StandardPagination()
        page = paginator.paginate_queryset(queryset, request, view=self)
        return paginator.get_paginated_response([incidents.serialize_incident(item) for item in page])

    def post(self, request):
        serializer = IncidentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = incidents.create_incident(
            organization_id=serializer.validated_data.get("organizationId"),
            title=serializer.validated_data["title"],
            details=serializer.validated_data.get("details") or "",
            category=serializer.validated_data["category"],
            severity=serializer.validated_data["severity"],
            reason=serializer.validated_data["reason"],
            actor=request.user,
            request=request,
        )
        return success_response(request, data, status=201)


class PlatformIncidentUpdateView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def post(self, request, incident_id):
        serializer = IncidentUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = incidents.update_incident(
            incident_id=incident_id,
            new_status=serializer.validated_data["status"],
            reason=serializer.validated_data["reason"],
            actor=request.user,
            request=request,
        )
        return success_response(request, data)


class PlatformRecoveryUpdateView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def post(self, request, item_id):
        serializer = RecoveryUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = incidents.update_recovery_item(
            item_id=item_id,
            new_status=serializer.validated_data["status"],
            reason=serializer.validated_data["reason"],
            actor=request.user,
            request=request,
        )
        return success_response(request, data)


class PlatformHealthView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        return success_response(request, health.provider_health())


class PlatformAuditOverviewView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        return success_response(request, audit.audit_overview())


class PlatformAuditEventListView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        queryset = audit.list_events(
            query=(request.query_params.get("q") or "").strip(),
            action=(request.query_params.get("action") or "").strip(),
            organization_id=(request.query_params.get("organizationId") or "").strip(),
        )
        paginator = StandardPagination()
        page = paginator.paginate_queryset(queryset, request, view=self)
        return paginator.get_paginated_response([services.serialize_activity(item) for item in page])


class PlatformAuditExportView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        audit.deny_export()

    def post(self, request):
        audit.deny_export()


class PlatformConnectQueueView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        return success_response(request, connect.connect_queue())

    def post(self, request):
        connect.deny_connect_action()


class PlatformSettingsView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        return success_response(request, services.platform_settings())


class PlatformReportsView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        return success_response(request, services.platform_reports())
