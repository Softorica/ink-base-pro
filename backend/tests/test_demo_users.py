from io import StringIO

from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import override_settings

from apps.identity.demo_seed import DEMO_ACCOUNTS, DEMO_BRANCH_NAME, DEMO_STUDIO_NAME, seed_demo_users
from apps.identity.models import User
from apps.tenancy.models import Branch, Organization, OrganizationMembership
from tests.conftest import create_user, login
from tests.test_platform import create_super_admin, platform_login


DEMO_PASSWORDS = {account["email"]: account["password"] for account in DEMO_ACCOUNTS}


def test_seed_demo_users_command_refuses_when_debug_is_false():
    with override_settings(DEBUG=False):
        try:
            call_command("seed_demo_users")
            raised = False
        except CommandError as exc:
            raised = True
            assert "DEBUG is False" in str(exc)
    assert raised
    assert not User.objects.filter(email="owner@inkbasepro.com").exists()


def test_seed_demo_users_is_idempotent_and_assigns_roles():
    out = StringIO()
    call_command("seed_demo_users", allow_demo_seed=True, stdout=out)
    first_output = out.getvalue()
    assert "Admin@12345" not in first_output
    assert "Owner@12345" not in first_output
    assert User.objects.filter(email__in=DEMO_PASSWORDS).count() == 5

    call_command("seed_demo_users", allow_demo_seed=True)
    assert User.objects.filter(email__in=DEMO_PASSWORDS).count() == 5
    assert Organization.objects.filter(display_name=DEMO_STUDIO_NAME).count() == 1
    organization = Organization.objects.get(display_name=DEMO_STUDIO_NAME)
    assert Branch.objects.filter(organization=organization, name=DEMO_BRANCH_NAME).count() == 1
    assert OrganizationMembership.objects.filter(organization=organization, status="active").count() == 3

    super_admin = User.objects.get(email="superadmin@inkbasepro.com")
    owner = User.objects.get(email="owner@inkbasepro.com")
    artist = User.objects.get(email="artist@inkbasepro.com")
    staff = User.objects.get(email="staff@inkbasepro.com")
    customer = User.objects.get(email="customer@inkbasepro.com")

    assert super_admin.is_super_admin
    assert super_admin.is_staff is False
    assert super_admin.is_superuser is False
    assert owner.platform_role == ""
    assert OrganizationMembership.objects.get(user=owner, organization=organization).role == "owner"
    assert OrganizationMembership.objects.get(user=artist, organization=organization).role == "artist"
    assert OrganizationMembership.objects.get(user=staff, organization=organization).role == "reception"
    assert customer.is_client
    assert customer.platform_role == ""
    assert not OrganizationMembership.objects.filter(user=customer, status="active").exists()
    assert not OrganizationMembership.objects.filter(user=super_admin, status="active").exists()


def test_demo_logins_and_unauthorized_access(csrf_client):
    seed_demo_users()
    organization = Organization.objects.get(display_name=DEMO_STUDIO_NAME)

    super_login = platform_login(csrf_client, "superadmin@inkbasepro.com", DEMO_PASSWORDS["superadmin@inkbasepro.com"])
    assert super_login.status_code == 200
    assert super_login.data["data"]["mfaEnrollmentRequired"] is True
    assert csrf_client.get("/api/v1/platform/dashboard/").status_code == 403
    csrf_client.post("/api/v1/auth/logout/", {}, format="json")

    for email in ("owner@inkbasepro.com", "artist@inkbasepro.com", "staff@inkbasepro.com", "customer@inkbasepro.com"):
        client = csrf_client.__class__(enforce_csrf_checks=True)
        response = login(client, email, DEMO_PASSWORDS[email])
        assert response.status_code == 200
        me = client.get("/api/v1/auth/me/")
        assert me.status_code == 200
        assert me.data["data"]["platformRole"] is None
        denied = client.get("/api/v1/platform/dashboard/")
        assert denied.status_code == 403
        platform_denied = platform_login(client, email, DEMO_PASSWORDS[email])
        assert platform_denied.status_code == 403

    owner_client = csrf_client.__class__(enforce_csrf_checks=True)
    login(owner_client, "owner@inkbasepro.com", DEMO_PASSWORDS["owner@inkbasepro.com"])
    owner_client.credentials(HTTP_X_CSRFTOKEN=owner_client.cookies["inkbase_csrf"].value)
    owner_org = owner_client.get(f"/api/v1/organizations/{organization.id}/")
    assert owner_org.status_code == 200
    assert owner_org.data["data"]["role"] == "owner"
    owner_branches = owner_client.get(f"/api/v1/organizations/{organization.id}/branches/")
    assert owner_branches.status_code == 200
    assert owner_branches.data["data"][0]["name"] == DEMO_BRANCH_NAME

    artist_client = csrf_client.__class__(enforce_csrf_checks=True)
    login(artist_client, "artist@inkbasepro.com", DEMO_PASSWORDS["artist@inkbasepro.com"])
    artist_client.credentials(HTTP_X_CSRFTOKEN=artist_client.cookies["inkbase_csrf"].value)
    artist_org = artist_client.get(f"/api/v1/organizations/{organization.id}/")
    assert artist_org.status_code == 200
    assert artist_org.data["data"]["role"] == "artist"
    artist_create = artist_client.post(
        f"/api/v1/organizations/{organization.id}/branches/",
        {"name": "Artist Branch", "timezone": "America/New_York"},
        format="json",
    )
    assert artist_create.status_code == 403

    staff_client = csrf_client.__class__(enforce_csrf_checks=True)
    login(staff_client, "staff@inkbasepro.com", DEMO_PASSWORDS["staff@inkbasepro.com"])
    staff_client.credentials(HTTP_X_CSRFTOKEN=staff_client.cookies["inkbase_csrf"].value)
    staff_org = staff_client.get(f"/api/v1/organizations/{organization.id}/")
    assert staff_org.status_code == 200
    assert staff_org.data["data"]["role"] == "reception"
    staff_create = staff_client.post(
        f"/api/v1/organizations/{organization.id}/branches/",
        {"name": "Staff Branch", "timezone": "America/New_York"},
        format="json",
    )
    assert staff_create.status_code == 403

    customer_client = csrf_client.__class__(enforce_csrf_checks=True)
    login(customer_client, "customer@inkbasepro.com", DEMO_PASSWORDS["customer@inkbasepro.com"])
    customer_client.credentials(HTTP_X_CSRFTOKEN=customer_client.cookies["inkbase_csrf"].value)
    me = customer_client.get("/api/v1/auth/me/")
    assert me.data["data"]["identityKind"] == "client"
    assert me.data["data"]["memberships"] == []
    customer_org = customer_client.get(f"/api/v1/organizations/{organization.id}/")
    assert customer_org.status_code == 403
    created = customer_client.post(
        "/api/v1/organizations/",
        {"type": "individual", "legalName": "Should Fail", "displayName": "Should Fail"},
        format="json",
    )
    assert created.status_code == 403


def test_demo_tenant_isolation_against_unrelated_studio(csrf_client):
    seed_demo_users()
    other_owner = create_user(email="other-demo-owner@example.com")
    login(csrf_client, other_owner.email)
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    other = csrf_client.post(
        "/api/v1/organizations/",
        {"type": "business", "legalName": "Other Studio LLC", "displayName": "Other Studio"},
        format="json",
    )
    other_id = other.data["data"]["id"]

    artist_client = csrf_client.__class__(enforce_csrf_checks=True)
    login(artist_client, "artist@inkbasepro.com", DEMO_PASSWORDS["artist@inkbasepro.com"])
    denied = artist_client.get(f"/api/v1/organizations/{other_id}/")
    assert denied.status_code == 403

    owner_client = csrf_client.__class__(enforce_csrf_checks=True)
    login(owner_client, "owner@inkbasepro.com", DEMO_PASSWORDS["owner@inkbasepro.com"])
    owner_denied = owner_client.get(f"/api/v1/organizations/{other_id}/")
    assert owner_denied.status_code == 403


def test_seed_does_not_change_unrelated_users():
    unrelated = create_user(email="keep-me@example.com", name="Keep Me")
    original_hash = unrelated.password
    seed_demo_users()
    unrelated.refresh_from_db()
    assert unrelated.full_name == "Keep Me"
    assert unrelated.password == original_hash
    assert unrelated.platform_role == ""
    create_super_admin(email="existing-platform@example.com")
    seed_demo_users()
    existing = User.objects.get(email="existing-platform@example.com")
    assert existing.is_super_admin
