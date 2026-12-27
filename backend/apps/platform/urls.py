from django.urls import path

from apps.platform.views import (
    PlatformBillingInvoiceListView,
    PlatformDashboardView,
    PlatformLoginView,
    PlatformPlanDetailView,
    PlatformPlanListCreateView,
    PlatformReportsView,
    PlatformSettingsView,
    PlatformStudioDetailView,
    PlatformStudioListView,
    PlatformStudioStatusView,
    PlatformSubscriptionRecordDetailView,
    PlatformSubscriptionRecordListCreateView,
    PlatformSubscriptionPlanChangeView,
    PlatformSubscriptionStatusView,
    PlatformSubscriptionView,
)

urlpatterns = [
    path("platform/auth/login/", PlatformLoginView.as_view(), name="platform-login"),
    path("platform/dashboard/", PlatformDashboardView.as_view(), name="platform-dashboard"),
    path("platform/studios/", PlatformStudioListView.as_view(), name="platform-studios"),
    path("platform/studios/<uuid:studio_id>/", PlatformStudioDetailView.as_view(), name="platform-studio-detail"),
    path("platform/studios/<uuid:studio_id>/status/", PlatformStudioStatusView.as_view(), name="platform-studio-status"),
    path("platform/subscriptions/", PlatformSubscriptionView.as_view(), name="platform-subscriptions"),
    path("platform/plans/", PlatformPlanListCreateView.as_view(), name="platform-plans"),
    path("platform/plans/<uuid:plan_id>/", PlatformPlanDetailView.as_view(), name="platform-plan-detail"),
    path("platform/subscriptions/records/", PlatformSubscriptionRecordListCreateView.as_view(), name="platform-subscription-records"),
    path(
        "platform/subscriptions/records/<uuid:subscription_id>/",
        PlatformSubscriptionRecordDetailView.as_view(),
        name="platform-subscription-detail",
    ),
    path(
        "platform/subscriptions/records/<uuid:subscription_id>/status/",
        PlatformSubscriptionStatusView.as_view(),
        name="platform-subscription-status",
    ),
    path(
        "platform/subscriptions/records/<uuid:subscription_id>/plan/",
        PlatformSubscriptionPlanChangeView.as_view(),
        name="platform-subscription-plan",
    ),
    path("platform/billing/invoices/", PlatformBillingInvoiceListView.as_view(), name="platform-billing-invoices"),
    path("platform/settings/", PlatformSettingsView.as_view(), name="platform-settings"),
    path("platform/reports/", PlatformReportsView.as_view(), name="platform-reports"),
]
