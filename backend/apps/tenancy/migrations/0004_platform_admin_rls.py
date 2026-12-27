from django.db import migrations


ENABLE_SQL = """
DROP POLICY IF EXISTS platform_admin_organization_access ON tenancy_organization;
CREATE POLICY platform_admin_organization_access ON tenancy_organization
    USING (current_setting('app.platform_admin', true) = 'true')
    WITH CHECK (current_setting('app.platform_admin', true) = 'true');

DROP POLICY IF EXISTS platform_admin_membership_access ON tenancy_organizationmembership;
CREATE POLICY platform_admin_membership_access ON tenancy_organizationmembership
    USING (current_setting('app.platform_admin', true) = 'true')
    WITH CHECK (current_setting('app.platform_admin', true) = 'true');

DROP POLICY IF EXISTS platform_admin_branch_access ON tenancy_branch;
CREATE POLICY platform_admin_branch_access ON tenancy_branch
    USING (current_setting('app.platform_admin', true) = 'true')
    WITH CHECK (current_setting('app.platform_admin', true) = 'true');

DROP POLICY IF EXISTS platform_admin_branchmembership_access ON tenancy_branchmembership;
CREATE POLICY platform_admin_branchmembership_access ON tenancy_branchmembership
    USING (current_setting('app.platform_admin', true) = 'true')
    WITH CHECK (current_setting('app.platform_admin', true) = 'true');
"""

DISABLE_SQL = """
DROP POLICY IF EXISTS platform_admin_organization_access ON tenancy_organization;
DROP POLICY IF EXISTS platform_admin_membership_access ON tenancy_organizationmembership;
DROP POLICY IF EXISTS platform_admin_branch_access ON tenancy_branch;
DROP POLICY IF EXISTS platform_admin_branchmembership_access ON tenancy_branchmembership;
"""


class Migration(migrations.Migration):
    dependencies = [
        ("tenancy", "0003_organization_status_reason"),
    ]

    operations = [
        migrations.RunSQL(ENABLE_SQL, DISABLE_SQL),
    ]
