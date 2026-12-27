from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("identity", "0002_platform_role"),
    ]

    operations = [
        migrations.AddField(
            model_name="user",
            name="identity_kind",
            field=models.CharField(
                blank=True,
                choices=[("", "Studio user"), ("client", "Client")],
                default="",
                max_length=20,
            ),
        ),
    ]
