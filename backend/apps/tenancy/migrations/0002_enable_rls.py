from django.db import migrations


ENABLE_SQL = """
ALTER TABLE tenancy_organization ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenancy_organization FORCE ROW LEVEL SECURITY;
ALTER TABLE tenancy_organizationmembership ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenancy_organizationmembership FORCE ROW LEVEL SECURITY;
ALTER TABLE tenancy_branch ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenancy_branch FORCE ROW LEVEL SECURITY;
ALTER TABLE tenancy_branchmembership ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenancy_branchmembership FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_organization_select ON tenancy_organization;
CREATE POLICY tenant_organization_select ON tenancy_organization
    USING (
        current_setting('app.user_id', true) <> ''
        AND EXISTS (
            SELECT 1 FROM tenancy_organizationmembership m
            WHERE m.organization_id = tenancy_organization.id
              AND m.user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
              AND m.status = 'active'
        )
    );

DROP POLICY IF EXISTS tenant_membership_access ON tenancy_organizationmembership;
CREATE POLICY tenant_membership_access ON tenancy_organizationmembership
    USING (
        user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
        OR organization_id = NULLIF(current_setting('app.organization_id', true), '')::uuid
    )
    WITH CHECK (
        user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
        OR organization_id = NULLIF(current_setting('app.organization_id', true), '')::uuid
    );

DROP POLICY IF EXISTS tenant_branch_access ON tenancy_branch;
CREATE POLICY tenant_branch_access ON tenancy_branch
    USING (
        organization_id = NULLIF(current_setting('app.organization_id', true), '')::uuid
    )
    WITH CHECK (
        organization_id = NULLIF(current_setting('app.organization_id', true), '')::uuid
    );

DROP POLICY IF EXISTS tenant_branchmembership_access ON tenancy_branchmembership;
CREATE POLICY tenant_branchmembership_access ON tenancy_branchmembership
    USING (
        EXISTS (
            SELECT 1 FROM tenancy_branch b
            WHERE b.id = tenancy_branchmembership.branch_id
              AND b.organization_id = NULLIF(current_setting('app.organization_id', true), '')::uuid
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM tenancy_branch b
            WHERE b.id = tenancy_branchmembership.branch_id
              AND b.organization_id = NULLIF(current_setting('app.organization_id', true), '')::uuid
        )
    );
"""

DISABLE_SQL = """
DROP POLICY IF EXISTS tenant_organization_select ON tenancy_organization;
DROP POLICY IF EXISTS tenant_membership_access ON tenancy_organizationmembership;
DROP POLICY IF EXISTS tenant_branch_access ON tenancy_branch;
DROP POLICY IF EXISTS tenant_branchmembership_access ON tenancy_branchmembership;
ALTER TABLE tenancy_organization DISABLE ROW LEVEL SECURITY;
ALTER TABLE tenancy_organizationmembership DISABLE ROW LEVEL SECURITY;
ALTER TABLE tenancy_branch DISABLE ROW LEVEL SECURITY;
ALTER TABLE tenancy_branchmembership DISABLE ROW LEVEL SECURITY;
"""


class Migration(migrations.Migration):
    dependencies = [
        ("tenancy", "0001_initial"),
    ]

    operations = [
        migrations.RunSQL(ENABLE_SQL, DISABLE_SQL),
    ]
