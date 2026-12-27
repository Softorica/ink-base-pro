from django.db import transaction
from rest_framework import status

from apps.audit.services import record_event
from apps.common.exceptions import ApiError
from apps.tenancy.models import Branch, BranchMembership, Organization, OrganizationMembership
from apps.tenancy.permissions import get_active_membership, membership_can_manage_branches, user_can_access_branch


def serialize_organization(organization, membership=None):
    payload = {
        "id": str(organization.id),
        "type": organization.owner_type,
        "legalName": organization.legal_name,
        "displayName": organization.display_name,
        "status": organization.status,
        "createdAt": organization.created_at.isoformat().replace("+00:00", "Z"),
    }
    if membership is not None:
        payload["role"] = membership.role
        payload["branchScope"] = membership.branch_scope
    return payload


def serialize_branch(branch):
    return {
        "id": str(branch.id),
        "organizationId": str(branch.organization_id),
        "name": branch.name,
        "timezone": branch.timezone,
        "address": branch.address,
        "hours": branch.hours,
        "isActive": branch.is_active,
    }


def serialize_memberships(user):
    memberships = (
        OrganizationMembership.objects.select_related("organization")
        .filter(user=user, status=OrganizationMembership.Status.ACTIVE)
        .order_by("organization__display_name")
    )
    return [serialize_organization(item.organization, item) for item in memberships]


def list_organizations(user):
    return serialize_memberships(user)


def get_organization_for_user(user, organization_id):
    membership = get_active_membership(user, organization_id)
    if membership is None:
        record_event(
            action="tenancy.cross_tenant.denied",
            actor=user,
            organization_id=organization_id,
            metadata={"reason": "missing_membership"},
        )
        raise ApiError("FORBIDDEN", "You do not have access to this action.", status.HTTP_403_FORBIDDEN)
    if membership.organization.status == Organization.Status.SUSPENDED:
        raise ApiError("ORG_SUSPENDED", "This organization is suspended.", status.HTTP_403_FORBIDDEN)
    return membership.organization, membership


def create_organization(*, user, owner_type, legal_name, display_name, request):
    if getattr(user, "is_client", False):
        raise ApiError("FORBIDDEN", "Client accounts cannot create a studio.", status.HTTP_403_FORBIDDEN)
    if not user.is_email_verified:
        raise ApiError("EMAIL_UNVERIFIED", "Verify your email before creating an organization.", status.HTTP_403_FORBIDDEN)
    with transaction.atomic():
        organization = Organization.objects.create(
            owner_type=owner_type,
            legal_name=legal_name.strip(),
            display_name=display_name.strip(),
            created_by=user,
            status=Organization.Status.SETUP_PENDING,
        )
        membership = OrganizationMembership.objects.create(
            user=user,
            organization=organization,
            role=OrganizationMembership.Role.OWNER,
            status=OrganizationMembership.Status.ACTIVE,
            branch_scope=OrganizationMembership.BranchScope.ALL,
        )
        request.session["active_organization_id"] = str(organization.id)
        record_event(
            action="organization.created",
            request=request,
            actor=user,
            organization_id=organization.id,
        )
    return serialize_organization(organization, membership)


def switch_organization(*, user, organization_id, request):
    organization, membership = get_organization_for_user(user, organization_id)
    request.session["active_organization_id"] = str(organization.id)
    record_event(
        action="organization.switched",
        request=request,
        actor=user,
        organization_id=organization.id,
    )
    return serialize_organization(organization, membership)


def list_branches(*, user, organization_id):
    organization, membership = get_organization_for_user(user, organization_id)
    branches = Branch.objects.filter(organization=organization, is_active=True).order_by("name")
    visible = [branch for branch in branches if user_can_access_branch(membership, branch)]
    return [serialize_branch(branch) for branch in visible]


def create_branch(*, user, organization_id, name, timezone, address, hours, request):
    organization, membership = get_organization_for_user(user, organization_id)
    if not membership_can_manage_branches(membership):
        raise ApiError("FORBIDDEN", "You do not have access to this action.", status.HTTP_403_FORBIDDEN)
    with transaction.atomic():
        branch = Branch.objects.create(
            organization=organization,
            name=name.strip(),
            timezone=timezone,
            address=address or {},
            hours=hours or {},
        )
        record_event(
            action="branch.created",
            request=request,
            actor=user,
            organization_id=organization.id,
            metadata={"branchId": str(branch.id)},
        )
    return serialize_branch(branch)


def assign_branch_membership(membership, branch):
    if str(branch.organization_id) != str(membership.organization_id):
        raise ApiError("FORBIDDEN", "You do not have access to this action.", status.HTTP_403_FORBIDDEN)
    BranchMembership.objects.get_or_create(membership=membership, branch=branch)
    membership.branch_scope = OrganizationMembership.BranchScope.RESTRICTED
    membership.save(update_fields=["branch_scope", "updated_at"])
