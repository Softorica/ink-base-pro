import uuid

import django.db.models.deletion
from django.db import migrations, models


ENABLE_SQL = """
ALTER TABLE platform_subscriptionplan ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_subscriptionplan FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_studiosubscription ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_studiosubscription FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_subscriptioninvoice ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_subscriptioninvoice FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS platform_admin_plan_access ON platform_subscriptionplan;
CREATE POLICY platform_admin_plan_access ON platform_subscriptionplan
    USING (current_setting('app.platform_admin', true) = 'true')
    WITH CHECK (current_setting('app.platform_admin', true) = 'true');

DROP POLICY IF EXISTS platform_admin_subscription_access ON platform_studiosubscription;
CREATE POLICY platform_admin_subscription_access ON platform_studiosubscription
    USING (current_setting('app.platform_admin', true) = 'true')
    WITH CHECK (current_setting('app.platform_admin', true) = 'true');

DROP POLICY IF EXISTS platform_admin_invoice_access ON platform_subscriptioninvoice;
CREATE POLICY platform_admin_invoice_access ON platform_subscriptioninvoice
    USING (current_setting('app.platform_admin', true) = 'true')
    WITH CHECK (current_setting('app.platform_admin', true) = 'true');

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'inkbase_app') THEN
        GRANT SELECT, INSERT, UPDATE, DELETE ON platform_subscriptionplan TO inkbase_app;
        GRANT SELECT, INSERT, UPDATE, DELETE ON platform_studiosubscription TO inkbase_app;
        GRANT SELECT, INSERT, UPDATE, DELETE ON platform_subscriptioninvoice TO inkbase_app;
    END IF;
END
$$;
"""

DISABLE_SQL = """
DROP POLICY IF EXISTS platform_admin_plan_access ON platform_subscriptionplan;
DROP POLICY IF EXISTS platform_admin_subscription_access ON platform_studiosubscription;
DROP POLICY IF EXISTS platform_admin_invoice_access ON platform_subscriptioninvoice;
ALTER TABLE platform_subscriptionplan DISABLE ROW LEVEL SECURITY;
ALTER TABLE platform_studiosubscription DISABLE ROW LEVEL SECURITY;
ALTER TABLE platform_subscriptioninvoice DISABLE ROW LEVEL SECURITY;
"""


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        ("tenancy", "0004_platform_admin_rls"),
    ]

    operations = [
        migrations.CreateModel(
            name="SubscriptionPlan",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("code", models.SlugField(max_length=40, unique=True)),
                ("name", models.CharField(max_length=120)),
                ("description", models.CharField(blank=True, max_length=255)),
                (
                    "billing_interval",
                    models.CharField(choices=[("month", "Month"), ("year", "Year")], default="month", max_length=12),
                ),
                ("amount", models.DecimalField(decimal_places=2, max_digits=10)),
                ("currency", models.CharField(default="USD", max_length=3)),
                ("branch_limit", models.PositiveIntegerField(blank=True, null=True)),
                ("is_active", models.BooleanField(default=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={"ordering": ["name"]},
        ),
        migrations.CreateModel(
            name="StudioSubscription",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                (
                    "status",
                    models.CharField(
                        choices=[
                            ("trial", "Trial"),
                            ("active", "Active"),
                            ("past_due", "Past due"),
                            ("cancelled", "Cancelled"),
                            ("expired", "Expired"),
                        ],
                        default="trial",
                        max_length=20,
                    ),
                ),
                ("billing_email", models.EmailField(blank=True, max_length=254)),
                ("trial_ends_at", models.DateTimeField(blank=True, null=True)),
                ("current_period_end", models.DateTimeField(blank=True, null=True)),
                ("cancelled_at", models.DateTimeField(blank=True, null=True)),
                ("status_reason", models.CharField(blank=True, max_length=255)),
                ("provider", models.CharField(default="none", max_length=32)),
                ("provider_subscription_id", models.CharField(blank=True, max_length=120)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "organization",
                    models.OneToOneField(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="platform_subscription",
                        to="tenancy.organization",
                    ),
                ),
                (
                    "plan",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="subscriptions",
                        to="platform.subscriptionplan",
                    ),
                ),
            ],
        ),
        migrations.CreateModel(
            name="SubscriptionInvoice",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("number", models.CharField(max_length=40, unique=True)),
                ("amount", models.DecimalField(decimal_places=2, max_digits=10)),
                ("currency", models.CharField(default="USD", max_length=3)),
                (
                    "status",
                    models.CharField(
                        choices=[
                            ("draft", "Draft"),
                            ("open", "Open"),
                            ("paid", "Paid"),
                            ("void", "Void"),
                            ("uncollectible", "Uncollectible"),
                        ],
                        default="open",
                        max_length=20,
                    ),
                ),
                ("issued_at", models.DateTimeField()),
                ("paid_at", models.DateTimeField(blank=True, null=True)),
                ("provider_invoice_id", models.CharField(blank=True, max_length=120)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                (
                    "organization",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="platform_invoices",
                        to="tenancy.organization",
                    ),
                ),
                (
                    "subscription",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="invoices",
                        to="platform.studiosubscription",
                    ),
                ),
            ],
            options={"ordering": ["-issued_at"]},
        ),
        migrations.AddIndex(
            model_name="studiosubscription",
            index=models.Index(fields=["status"], name="platform_st_status_idx"),
        ),
        migrations.RunSQL(ENABLE_SQL, DISABLE_SQL),
    ]
