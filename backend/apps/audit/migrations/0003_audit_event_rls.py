from django.db import migrations


ENABLE_SQL = """
ALTER TABLE audit_auditevent ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_auditevent FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS audit_event_select ON audit_auditevent;
CREATE POLICY audit_event_select ON audit_auditevent
    FOR SELECT
    USING (
        current_setting('app.platform_admin', true) = 'true'
        OR actor_id = NULLIF(current_setting('app.user_id', true), '')::uuid
        OR (
            organization_id IS NOT NULL
            AND organization_id = NULLIF(current_setting('app.organization_id', true), '')::uuid
        )
        OR id = NULLIF(current_setting('app.audit_returning_id', true), '')::uuid
    );

DROP POLICY IF EXISTS audit_event_insert ON audit_auditevent;
CREATE POLICY audit_event_insert ON audit_auditevent
    FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS audit_event_actor_clear ON audit_auditevent;
CREATE POLICY audit_event_actor_clear ON audit_auditevent
    FOR UPDATE
    USING (true)
    WITH CHECK (actor_id IS NULL);

CREATE OR REPLACE FUNCTION audit_auditevent_append_only()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        RAISE EXCEPTION 'audit events are append-only';
    END IF;
    IF NEW.id IS DISTINCT FROM OLD.id
       OR NEW.organization_id IS DISTINCT FROM OLD.organization_id
       OR NEW.action IS DISTINCT FROM OLD.action
       OR NEW.request_id IS DISTINCT FROM OLD.request_id
       OR NEW.ip_address IS DISTINCT FROM OLD.ip_address
       OR NEW.metadata IS DISTINCT FROM OLD.metadata
       OR NEW.created_at IS DISTINCT FROM OLD.created_at
       OR (NEW.actor_id IS NOT NULL AND NEW.actor_id IS DISTINCT FROM OLD.actor_id)
    THEN
        RAISE EXCEPTION 'audit events are append-only';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS audit_auditevent_append_only ON audit_auditevent;
CREATE TRIGGER audit_auditevent_append_only
    BEFORE UPDATE OR DELETE ON audit_auditevent
    FOR EACH ROW
    EXECUTE FUNCTION audit_auditevent_append_only();

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'inkbase_app') THEN
        GRANT SELECT, INSERT ON audit_auditevent TO inkbase_app;
        REVOKE UPDATE, DELETE ON audit_auditevent FROM inkbase_app;
        GRANT UPDATE (actor_id) ON audit_auditevent TO inkbase_app;
    END IF;
END
$$;
"""

DISABLE_SQL = """
DROP TRIGGER IF EXISTS audit_auditevent_append_only ON audit_auditevent;
DROP FUNCTION IF EXISTS audit_auditevent_append_only();
DROP POLICY IF EXISTS audit_event_select ON audit_auditevent;
DROP POLICY IF EXISTS audit_event_insert ON audit_auditevent;
DROP POLICY IF EXISTS audit_event_actor_clear ON audit_auditevent;
ALTER TABLE audit_auditevent DISABLE ROW LEVEL SECURITY;
"""


class Migration(migrations.Migration):
    dependencies = [
        ("audit", "0002_initial"),
    ]

    operations = [
        migrations.RunSQL(ENABLE_SQL, DISABLE_SQL),
    ]
