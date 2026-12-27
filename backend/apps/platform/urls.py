from django.urls import path

from apps.platform.views import (
    PlatformDashboardView,
    PlatformLoginView,
    PlatformReportsView,
    PlatformSettingsView,
    PlatformStudioDetailView,
    PlatformStudioListView,
    PlatformStudioStatusView,
    PlatformSubscriptionView,
)

urlpatterns = [
    path("platform/auth/login/", PlatformLoginView.as_view(), name="platform-login"),
    path("platform/dashboard/", PlatformDashboardView.as_view(), name="platform-dashboard"),
    path("platform/studios/", PlatformStudioListView.as_view(), name="platform-studios"),
    path("platform/studios/<uuid:studio_id>/", PlatformStudioDetailView.as_view(), name="platform-studio-detail"),
    path("platform/studios/<uuid:studio_id>/status/", PlatformStudioStatusView.as_view(), name="platform-studio-status"),
    path("platform/subscriptions/", PlatformSubscriptionView.as_view(), name="platform-subscriptions"),
    path("platform/settings/", PlatformSettingsView.as_view(), name="platform-settings"),
    path("platform/reports/", PlatformReportsView.as_view(), name="platform-reports"),
]
