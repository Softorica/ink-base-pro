from django.urls import path

from apps.tenancy.views import (
    BranchListCreateView,
    MembershipListView,
    OrganizationDetailView,
    OrganizationListCreateView,
    OrganizationSwitchView,
)

urlpatterns = [
    path("organizations/", OrganizationListCreateView.as_view(), name="organization-list"),
    path("organizations/switch/", OrganizationSwitchView.as_view(), name="organization-switch"),
    path("organizations/<uuid:organization_id>/", OrganizationDetailView.as_view(), name="organization-detail"),
    path("organizations/<uuid:organization_id>/branches/", BranchListCreateView.as_view(), name="branch-list"),
    path("me/memberships/", MembershipListView.as_view(), name="me-memberships"),
]
