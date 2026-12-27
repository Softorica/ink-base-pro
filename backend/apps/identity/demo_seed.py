from django.db import transaction
from django.utils import timezone

from apps.identity.models import User
from apps.tenancy.models import Branch, Organization, OrganizationMembership
from apps.tenancy.services import assign_branch_membership

DEMO_STUDIO_NAME = "InkBase Demo Studio"
DEMO_STUDIO_LEGAL_NAME = "InkBase Demo Studio LLC"
DEMO_BRANCH_NAME = "Main Studio"
DEMO_BRANCH_TIMEZONE = "America/New_York"

DEMO_ACCOUNTS = (
    {
        "email": "superadmin@inkbasepro.com",
        "password": "Admin@12345",
        "name": "Demo Super Admin",
        "platform_role": User.PlatformRole.SUPER_ADMIN,
        "identity_kind": User.IdentityKind.STUDIO,
        "membership_role": None,
    },
    {
        "email": "owner@inkbasepro.com",
        "password": "Owner@12345",
        "name": "Demo Studio Owner",
        "platform_role": User.PlatformRole.NONE,
        "identity_kind": User.IdentityKind.STUDIO,
        "membership_role": OrganizationMembership.Role.OWNER,
    },
    {
        "email": "artist@inkbasepro.com",
        "password": "Artist@12345",
        "name": "Demo Artist",
        "platform_role": User.PlatformRole.NONE,
        "identity_kind": User.IdentityKind.STUDIO,
        "membership_role": OrganizationMembership.Role.ARTIST,
    },
    {
        "email": "staff@inkbasepro.com",
        "password": "Staff@12345",
        "name": "Demo Receptionist",
        "platform_role": User.PlatformRole.NONE,
        "identity_kind": User.IdentityKind.STUDIO,
        "membership_role": OrganizationMembership.Role.RECEPTION,
    },
    {
        "email": "customer@inkbasepro.com",
        "password": "Customer@12345",
        "name": "Demo Customer",
        "platform_role": User.PlatformRole.NONE,
        "identity_kind": User.IdentityKind.CLIENT,
        "membership_role": None,
    },
)


def _ensure_user(account):
    email = account["email"]
    user = User.objects.filter(email=email).first()
    created = user is None
    if user is None:
        extra = {
            "full_name": account["name"],
            "terms_version": "v4",
        }
        if account["platform_role"] == User.PlatformRole.SUPER_ADMIN:
            user = User.objects.create_platform_admin(email=email, password=account["password"], **extra)
        elif account["identity_kind"] == User.IdentityKind.CLIENT:
            user = User.objects.create_client_user(email=email, password=account["password"], **extra)
        else:
            user = User.objects.create_user(email=email, password=account["password"], **extra)

    user.full_name = account["name"]
    user.platform_role = account["platform_role"]
    user.identity_kind = account["identity_kind"]
    user.is_staff = False
    user.is_superuser = False
    user.is_active = True
    if user.email_verified_at is None:
        user.email_verified_at = timezone.now()
    user.set_password(account["password"])
    user.save()
    return user, created


def _ensure_membership(*, user, organization, role, branch_scope):
    membership = (
        OrganizationMembership.objects.filter(
            user=user,
            organization=organization,
            status=OrganizationMembership.Status.ACTIVE,
        ).first()
        or OrganizationMembership.objects.filter(user=user, organization=organization).first()
    )
    if membership is None:
        membership = OrganizationMembership.objects.create(
            user=user,
            organization=organization,
            role=role,
            status=OrganizationMembership.Status.ACTIVE,
            branch_scope=branch_scope,
        )
        return membership

    membership.role = role
    membership.status = OrganizationMembership.Status.ACTIVE
    membership.branch_scope = branch_scope
    membership.save(update_fields=["role", "status", "branch_scope", "updated_at"])
    return membership


def _revoke_demo_memberships(user, organization):
    OrganizationMembership.objects.filter(
        user=user,
        organization=organization,
        status=OrganizationMembership.Status.ACTIVE,
    ).update(status=OrganizationMembership.Status.REVOKED, updated_at=timezone.now())


def seed_demo_users():
    created_emails = []
    updated_emails = []
    with transaction.atomic():
        users = {}
        for account in DEMO_ACCOUNTS:
            user, created = _ensure_user(account)
            users[account["email"]] = user
            (created_emails if created else updated_emails).append(account["email"])

        owner = users["owner@inkbasepro.com"]
        organization = Organization.objects.filter(
            created_by=owner,
            display_name=DEMO_STUDIO_NAME,
        ).first()
        if organization is None:
            organization = Organization.objects.create(
                owner_type=Organization.OwnerType.BUSINESS,
                legal_name=DEMO_STUDIO_LEGAL_NAME,
                display_name=DEMO_STUDIO_NAME,
                created_by=owner,
                status=Organization.Status.ACTIVE,
                status_reason="Development demo studio",
                status_changed_at=timezone.now(),
            )
        else:
            organization.legal_name = DEMO_STUDIO_LEGAL_NAME
            organization.owner_type = Organization.OwnerType.BUSINESS
            organization.status = Organization.Status.ACTIVE
            organization.status_reason = "Development demo studio"
            organization.status_changed_at = timezone.now()
            organization.save(
                update_fields=[
                    "legal_name",
                    "owner_type",
                    "status",
                    "status_reason",
                    "status_changed_at",
                    "updated_at",
                ]
            )

        branch, _ = Branch.objects.get_or_create(
            organization=organization,
            name=DEMO_BRANCH_NAME,
            defaults={"timezone": DEMO_BRANCH_TIMEZONE, "is_active": True},
        )
        if branch.timezone != DEMO_BRANCH_TIMEZONE or not branch.is_active:
            branch.timezone = DEMO_BRANCH_TIMEZONE
            branch.is_active = True
            branch.save(update_fields=["timezone", "is_active", "updated_at"])

        owner_membership = _ensure_membership(
            user=owner,
            organization=organization,
            role=OrganizationMembership.Role.OWNER,
            branch_scope=OrganizationMembership.BranchScope.ALL,
        )
        owner_membership.branch_memberships.all().delete()

        for email, role in (
            ("artist@inkbasepro.com", OrganizationMembership.Role.ARTIST),
            ("staff@inkbasepro.com", OrganizationMembership.Role.RECEPTION),
        ):
            membership = _ensure_membership(
                user=users[email],
                organization=organization,
                role=role,
                branch_scope=OrganizationMembership.BranchScope.RESTRICTED,
            )
            assign_branch_membership(membership, branch)

        for email in ("superadmin@inkbasepro.com", "customer@inkbasepro.com"):
            _revoke_demo_memberships(users[email], organization)

    return {
        "created": created_emails,
        "updated": updated_emails,
        "studio": organization.display_name,
        "branch": branch.name,
        "studioId": str(organization.id),
        "branchId": str(branch.id),
    }
