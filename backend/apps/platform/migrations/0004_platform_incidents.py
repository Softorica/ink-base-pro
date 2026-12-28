import uuid

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


ENABLE_SQL = """
ALTER TABLE platform_platformincident ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_platformincident FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_recoverychecklistitem ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_recoverychecklistitem FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS platform_admin_incident_access ON platform_platformincident;
CREATE POLICY platform_admin_incident_access ON platform_platformincident
    USING (current_setting('app.platform_admin', true) = 'true')
    WITH CHECK (current_setting('app.platform_admin', true) = 'true');

DROP POLICY IF EXISTS platform_admin_recovery_access ON platform_recoverychecklistitem;
CREATE POLICY platform_admin_recovery_access ON platform_recoverychecklistitem
    USING (current_setting('app.platform_admin', true) = 'true')
    WITH CHECK (current_setting('app.platform_admin', true) = 'true');

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'inkbase_app') THEN
        GRANT SELECT, INSERT, UPDATE, DELETE ON platform_platformincident TO inkbase_app;
        GRANT SELECT, INSERT, UPDATE, DELETE ON platform_recoverychecklistitem TO inkbase_app;
    END IF;
END
$$;
"""

DISABLE_SQL = """
DROP POLICY IF EXISTS platform_admin_incident_access ON platform_platformincident;
DROP POLICY IF EXISTS platform_admin_recovery_access ON platform_recoverychecklistitem;
ALTER TABLE platform_platformincident DISABLE ROW LEVEL SECURITY;
ALTER TABLE platform_recoverychecklistitem DISABLE ROW LEVEL SECURITY;
"""


class Migration(migrations.Migration):
    dependencies = [
        ("platform", "0003_platform_feature_flags"),
        ("tenancy", "0001_initial"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="PlatformIncident",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("title", models.CharField(max_length=180)),
                ("details", models.TextField(blank=True)),
                (
                    "category",
                    models.CharField(
                        choices=[
                            ("failed_backup", "Failed backup"),
                            ("elevated_errors", "Elevated errors"),
                            ("cross_tenant", "Cross-tenant incident"),
                            ("operational", "Operational"),
                        ],
                        max_length=32,
                    ),
                ),
                (
                    "severity",
                    models.CharField(
                        choices=[("info", "Info"), ("warning", "Warning"), ("critical", "Critical")],
                        default="warning",
                        max_length=20,
                    ),
                ),
                (
                    "status",
                    models.CharField(
                        choices=[("open", "Open"), ("investigating", "Investigating"), ("resolved", "Resolved")],
                        default="open",
                        max_length=20,
                    ),
                ),
                ("status_reason", models.CharField(blank=True, max_length=255)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "created_by",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="created_platform_incidents",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                (
                    "organization",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="platform_incidents",
                        to="tenancy.organization",
                    ),
                ),
            ],
            options={"ordering": ["-created_at"]},
        ),
        migrations.CreateModel(
            name="RecoveryChecklistItem",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("key", models.SlugField(max_length=60, unique=True)),
                ("title", models.CharField(max_length=180)),
                ("description", models.CharField(max_length=255)),
                (
                    "status",
                    models.CharField(
                        choices=[
                            ("not_recorded", "Not recorded"),
                            ("in_progress", "In progress"),
                            ("completed", "Completed"),
                            ("blocked", "Blocked"),
                        ],
                        default="not_recorded",
                        max_length=20,
                    ),
                ),
                ("reason", models.CharField(blank=True, max_length=255)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                (
                    "updated_by",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="updated_recovery_items",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={"ordering": ["title"]},
        ),
        migrations.RunSQL(ENABLE_SQL, DISABLE_SQL),
    ]
