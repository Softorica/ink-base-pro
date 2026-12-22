from rest_framework.permissions import BasePermission

from apps.tenancy.models import OrganizationMembership


class IsVerifiedUser(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_email_verified)


def get_active_membership(user, organization_id):
    if not user or not user.is_authenticated or not organization_id:
        return None
    return (
        OrganizationMembership.objects.select_related("organization")
        .filter(
            user=user,
            organization_id=organization_id,
            status=OrganizationMembership.Status.ACTIVE,
        )
        .first()
    )


def membership_can_manage_branches(membership):
    return membership and membership.role in {
        OrganizationMembership.Role.OWNER,
        OrganizationMembership.Role.ADMIN,
    }


def user_can_access_branch(membership, branch):
    if membership is None or branch.organization_id != membership.organization_id:
        return False
    if membership.branch_scope == OrganizationMembership.BranchScope.ALL:
        return True
    return membership.branch_memberships.filter(branch=branch).exists()
