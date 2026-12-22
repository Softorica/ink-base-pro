from django.db import connection
from django.utils import timezone

from apps.tenancy.models import Branch, Organization, OrganizationMembership
from apps.tenancy.services import assign_branch_membership
from tests.conftest import create_user, login


def _create_org(client, name):
    response = client.post(
        "/api/v1/organizations/",
        {"type": "individual", "legalName": name, "displayName": name},
        format="json",
    )
    assert response.status_code == 201
    return response.data["data"]


def test_organization_membership_and_switch(authed_client, verified_user):
    org = _create_org(authed_client, "North Studio")
    listing = authed_client.get("/api/v1/organizations/")
    assert listing.status_code == 200
    assert listing.data["data"][0]["id"] == org["id"]
    switched = authed_client.post("/api/v1/organizations/switch/", {"organizationId": org["id"]}, format="json")
    assert switched.status_code == 200
    assert OrganizationMembership.objects.filter(user=verified_user, organization_id=org["id"]).exists()


def test_cross_tenant_organization_access_is_denied(csrf_client):
    owner_a = create_user(email="a@example.com")
    owner_b = create_user(email="b@example.com")
    login(csrf_client, owner_a.email)
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    org_a = _create_org(csrf_client, "Studio A")

    other = csrf_client.__class__(enforce_csrf_checks=True)
    login(other, owner_b.email)
    other.credentials(HTTP_X_CSRFTOKEN=other.cookies["inkbase_csrf"].value)
    org_b = _create_org(other, "Studio B")

    denied = other.get(f"/api/v1/organizations/{org_a['id']}/")
    assert denied.status_code == 403
    assert denied.data["error"]["code"] == "FORBIDDEN"

    branches_denied = other.get(f"/api/v1/organizations/{org_a['id']}/branches/")
    assert branches_denied.status_code == 403

    own = other.get(f"/api/v1/organizations/{org_b['id']}/")
    assert own.status_code == 200


def test_branch_permission_enforcement(authed_client, verified_user):
    org = _create_org(authed_client, "Branch Studio")
    created = authed_client.post(
        f"/api/v1/organizations/{org['id']}/branches/",
        {"name": "Main", "timezone": "America/New_York", "address": {"city": "Austin"}, "hours": {}},
        format="json",
    )
    assert created.status_code == 201
    branch_id = created.data["data"]["id"]

    staff = create_user(email="artist@example.com", name="Artist")
    membership = OrganizationMembership.objects.create(
        user=staff,
        organization_id=org["id"],
        role=OrganizationMembership.Role.ARTIST,
        status=OrganizationMembership.Status.ACTIVE,
        branch_scope=OrganizationMembership.BranchScope.RESTRICTED,
    )
    staff_client = authed_client.__class__(enforce_csrf_checks=True)
    login(staff_client, staff.email)
    staff_client.credentials(HTTP_X_CSRFTOKEN=staff_client.cookies["inkbase_csrf"].value)
    hidden = staff_client.get(f"/api/v1/organizations/{org['id']}/branches/")
    assert hidden.status_code == 200
    assert hidden.data["data"] == []

    assign_branch_membership(membership, Branch.objects.get(id=branch_id))
    visible = staff_client.get(f"/api/v1/organizations/{org['id']}/branches/")
    assert len(visible.data["data"]) == 1

    forbidden_create = staff_client.post(
        f"/api/v1/organizations/{org['id']}/branches/",
        {"name": "Second", "timezone": "America/Chicago"},
        format="json",
    )
    assert forbidden_create.status_code == 403


def test_rls_hides_other_tenant_branches(authed_client, verified_user):
    org = _create_org(authed_client, "RLS Studio")
    authed_client.post(
        f"/api/v1/organizations/{org['id']}/branches/",
        {"name": "Main", "timezone": "America/New_York"},
        format="json",
    )
    other_owner = create_user(email="other-rls@example.com")
    other_org = Organization.objects.create(
        owner_type="business",
        legal_name="Other LLC",
        display_name="Other LLC",
        created_by=other_owner,
        status="setup_pending",
    )
    OrganizationMembership.objects.create(
        user=other_owner,
        organization=other_org,
        role="owner",
        status="active",
        branch_scope="all",
    )
    Branch.objects.create(organization=other_org, name="Hidden", timezone="America/Chicago")

    with connection.cursor() as cursor:
        cursor.execute(
            """
            DO $$
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'inkbase_app') THEN
                    CREATE ROLE inkbase_app LOGIN PASSWORD 'inkbase_dev_only' NOSUPERUSER NOBYPASSRLS;
                END IF;
            END
            $$;
            """
        )
        cursor.execute("GRANT SELECT ON ALL TABLES IN SCHEMA public TO inkbase_app")
        cursor.execute("SET ROLE inkbase_app")
        cursor.execute("SELECT set_config('app.organization_id', %s, false)", [org["id"]])
        cursor.execute("SELECT set_config('app.user_id', %s, false)", [str(verified_user.id)])
        cursor.execute("SELECT name FROM tenancy_branch ORDER BY name")
        names = [row[0] for row in cursor.fetchall()]
        cursor.execute("RESET ROLE")
    assert names == ["Main"]
    assert "Hidden" not in names
