from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("tenancy", "0002_enable_rls"),
    ]

    operations = [
        migrations.AddField(
            model_name="organization",
            name="status_reason",
            field=models.CharField(blank=True, max_length=255),
        ),
        migrations.AddField(
            model_name="organization",
            name="status_changed_at",
            field=models.DateTimeField(blank=True, null=True),
        ),
    ]
