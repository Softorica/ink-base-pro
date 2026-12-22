from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from apps.common.responses import success_response
from apps.tenancy.permissions import IsVerifiedUser
from apps.tenancy.serializers import BranchCreateSerializer, OrganizationCreateSerializer, OrganizationSwitchSerializer
from apps.tenancy import services


class OrganizationListCreateView(APIView):
    permission_classes = [IsAuthenticated, IsVerifiedUser]

    def get(self, request):
        return success_response(request, services.list_organizations(request.user))

    def post(self, request):
        serializer = OrganizationCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = services.create_organization(
            user=request.user,
            owner_type=serializer.validated_data["type"],
            legal_name=serializer.validated_data["legalName"],
            display_name=serializer.validated_data["displayName"],
            request=request,
        )
        return success_response(request, data, status=201)


class OrganizationDetailView(APIView):
    permission_classes = [IsAuthenticated, IsVerifiedUser]

    def get(self, request, organization_id):
        organization, membership = services.get_organization_for_user(request.user, organization_id)
        return success_response(request, services.serialize_organization(organization, membership))


class OrganizationSwitchView(APIView):
    permission_classes = [IsAuthenticated, IsVerifiedUser]

    def post(self, request):
        serializer = OrganizationSwitchSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = services.switch_organization(
            user=request.user,
            organization_id=serializer.validated_data["organizationId"],
            request=request,
        )
        return success_response(request, data)


class MembershipListView(APIView):
    permission_classes = [IsAuthenticated, IsVerifiedUser]

    def get(self, request):
        return success_response(request, services.serialize_memberships(request.user))


class BranchListCreateView(APIView):
    permission_classes = [IsAuthenticated, IsVerifiedUser]

    def get(self, request, organization_id):
        return success_response(request, services.list_branches(user=request.user, organization_id=organization_id))

    def post(self, request, organization_id):
        serializer = BranchCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = services.create_branch(
            user=request.user,
            organization_id=organization_id,
            name=serializer.validated_data["name"],
            timezone=serializer.validated_data["timezone"],
            address=serializer.validated_data.get("address"),
            hours=serializer.validated_data.get("hours"),
            request=request,
        )
        return success_response(request, data, status=201)
