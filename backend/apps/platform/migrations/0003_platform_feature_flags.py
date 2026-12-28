import uuid

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


ENABLE_SQL = """
ALTER TABLE platform_featureflag ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_featureflag FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS platform_admin_flagstore_access ON platform_featureflag;
CREATE POLICY platform_admin_flagstore_access ON platform_featureflag
    USING (current_setting('app.platform_admin', true) = 'true')
    WITH CHECK (current_setting('app.platform_admin', true) = 'true');

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'inkbase_app') THEN
        GRANT SELECT, INSERT, UPDATE, DELETE ON platform_featureflag TO inkbase_app;
    END IF;
END
$$;
"""

DISABLE_SQL = """
DROP POLICY IF EXISTS platform_admin_flagstore_access ON platform_featureflag;
ALTER TABLE platform_featureflag DISABLE ROW LEVEL SECURITY;
"""


class Migration(migrations.Migration):
    dependencies = [
        ("platform", "0002_platform_support"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="FeatureFlag",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("key", models.SlugField(max_length=60, unique=True)),
                ("name", models.CharField(max_length=120)),
                ("description", models.CharField(max_length=255)),
                ("enabled", models.BooleanField(default=False)),
                ("updated_reason", models.CharField(blank=True, max_length=255)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "updated_by",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="updated_feature_flags",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={"ordering": ["name"]},
        ),
        migrations.RunSQL(ENABLE_SQL, DISABLE_SQL),
    ]
