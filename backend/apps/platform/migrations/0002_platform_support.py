import uuid

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


ENABLE_SQL = """
ALTER TABLE platform_supportticket ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_supportticket FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_supportflag ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_supportflag FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_impersonationsession ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_impersonationsession FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS platform_admin_ticket_access ON platform_supportticket;
CREATE POLICY platform_admin_ticket_access ON platform_supportticket
    USING (current_setting('app.platform_admin', true) = 'true')
    WITH CHECK (current_setting('app.platform_admin', true) = 'true');

DROP POLICY IF EXISTS platform_admin_flag_access ON platform_supportflag;
CREATE POLICY platform_admin_flag_access ON platform_supportflag
    USING (current_setting('app.platform_admin', true) = 'true')
    WITH CHECK (current_setting('app.platform_admin', true) = 'true');

DROP POLICY IF EXISTS platform_admin_impersonation_access ON platform_impersonationsession;
CREATE POLICY platform_admin_impersonation_access ON platform_impersonationsession
    USING (
        current_setting('app.platform_admin', true) = 'true'
        OR admin_id = NULLIF(current_setting('app.user_id', true), '')::uuid
        OR target_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
    WITH CHECK (
        current_setting('app.platform_admin', true) = 'true'
        OR admin_id = NULLIF(current_setting('app.user_id', true), '')::uuid
        OR target_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    );

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'inkbase_app') THEN
        GRANT SELECT, INSERT, UPDATE, DELETE ON platform_supportticket TO inkbase_app;
        GRANT SELECT, INSERT, UPDATE, DELETE ON platform_supportflag TO inkbase_app;
        GRANT SELECT, INSERT, UPDATE, DELETE ON platform_impersonationsession TO inkbase_app;
    END IF;
END
$$;
"""

DISABLE_SQL = """
DROP POLICY IF EXISTS platform_admin_ticket_access ON platform_supportticket;
DROP POLICY IF EXISTS platform_admin_flag_access ON platform_supportflag;
DROP POLICY IF EXISTS platform_admin_impersonation_access ON platform_impersonationsession;
ALTER TABLE platform_supportticket DISABLE ROW LEVEL SECURITY;
ALTER TABLE platform_supportflag DISABLE ROW LEVEL SECURITY;
ALTER TABLE platform_impersonationsession DISABLE ROW LEVEL SECURITY;
"""


class Migration(migrations.Migration):
    dependencies = [
        ("platform", "0001_platform_billing"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="SupportTicket",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("subject", models.CharField(max_length=180)),
                ("details", models.TextField(blank=True)),
                (
                    "status",
                    models.CharField(
                        choices=[("open", "Open"), ("in_progress", "In progress"), ("resolved", "Resolved")],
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
                        related_name="created_support_tickets",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                (
                    "organization",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="support_tickets",
                        to="tenancy.organization",
                    ),
                ),
            ],
            options={"ordering": ["-created_at"]},
        ),
        migrations.CreateModel(
            name="SupportFlag",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("label", models.CharField(max_length=120)),
                ("details", models.CharField(blank=True, max_length=255)),
                (
                    "severity",
                    models.CharField(
                        choices=[("info", "Info"), ("warning", "Warning"), ("critical", "Critical")],
                        default="warning",
                        max_length=20,
                    ),
                ),
                ("is_active", models.BooleanField(default=True)),
                ("reason", models.CharField(max_length=255)),
                ("cleared_at", models.DateTimeField(blank=True, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "created_by",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="created_support_flags",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                (
                    "organization",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="support_flags",
                        to="tenancy.organization",
                    ),
                ),
            ],
            options={"ordering": ["-created_at"]},
        ),
        migrations.CreateModel(
            name="ImpersonationSession",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("reason", models.CharField(max_length=255)),
                ("started_at", models.DateTimeField(auto_now_add=True)),
                ("expires_at", models.DateTimeField()),
                ("ended_at", models.DateTimeField(blank=True, null=True)),
                ("ended_reason", models.CharField(blank=True, max_length=255)),
                (
                    "admin",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="started_impersonations",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                (
                    "organization",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="impersonation_sessions",
                        to="tenancy.organization",
                    ),
                ),
                (
                    "target_user",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="impersonation_sessions",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={"ordering": ["-started_at"]},
        ),
        migrations.AddIndex(
            model_name="impersonationsession",
            index=models.Index(fields=["ended_at", "expires_at"], name="platform_im_ended_a_idx"),
        ),
        migrations.RunSQL(ENABLE_SQL, DISABLE_SQL),
    ]
