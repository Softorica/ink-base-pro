from django.core.management.base import BaseCommand
from django.db import connection


class Command(BaseCommand):
    help = "Create the non-superuser application role used to enforce PostgreSQL RLS."

    def handle(self, *args, **options):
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
            cursor.execute("GRANT CONNECT ON DATABASE %s TO inkbase_app" % connection.settings_dict["NAME"])
            cursor.execute("GRANT USAGE ON SCHEMA public TO inkbase_app")
            cursor.execute("GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO inkbase_app")
            cursor.execute("GRANT SELECT, INSERT ON audit_auditevent TO inkbase_app")
            cursor.execute("REVOKE UPDATE, DELETE ON audit_auditevent FROM inkbase_app")
            cursor.execute("GRANT UPDATE (actor_id) ON audit_auditevent TO inkbase_app")
            cursor.execute("GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO inkbase_app")
            cursor.execute("ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO inkbase_app")
        self.stdout.write(self.style.SUCCESS("RLS application role inkbase_app is ready."))
