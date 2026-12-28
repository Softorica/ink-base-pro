from django.db import connection, transaction
from django.db.utils import DatabaseError

from apps.audit.models import AuditEvent
from apps.audit.services import record_event
from apps.tenancy.models import Organization
from tests.conftest import create_user, login
from tests.test_platform import create_super_admin, platform_login


def _ensure_app_role():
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
        cursor.execute("GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO inkbase_app")
        cursor.execute("GRANT SELECT, INSERT ON audit_auditevent TO inkbase_app")
        cursor.execute("REVOKE UPDATE, DELETE ON audit_auditevent FROM inkbase_app")
        cursor.execute("GRANT UPDATE (actor_id) ON audit_auditevent TO inkbase_app")
        cursor.execute(
            """
            SELECT rolsuper, rolbypassrls
            FROM pg_roles
            WHERE rolname = 'inkbase_app'
            """
        )
        rolsuper, rolbypassrls = cursor.fetchone()
        assert rolsuper is False
        assert rolbypassrls is False
        cursor.execute(
            """
            SELECT relrowsecurity, relforcerowsecurity
            FROM pg_class
            WHERE relname = 'audit_auditevent'
            """
        )
        enabled, forced = cursor.fetchone()
        assert enabled is True
        assert forced is True


def _as_app_role(organization_id="", user_id="", platform_admin=""):
    cursor = connection.cursor()
    cursor.execute("SET ROLE inkbase_app")
    cursor.execute("SELECT set_config('app.organization_id', %s, false)", [organization_id])
    cursor.execute("SELECT set_config('app.user_id', %s, false)", [user_id])
    cursor.execute("SELECT set_config('app.platform_admin', %s, false)", [platform_admin])
    cursor.execute("SELECT set_config('app.audit_returning_id', %s, false)", [""])
    return cursor


def _reset_role(cursor):
    cursor.execute("RESET ROLE")
    cursor.execute("SELECT set_config('app.organization_id', %s, false)", [""])
    cursor.execute("SELECT set_config('app.user_id', %s, false)", [""])
    cursor.execute("SELECT set_config('app.platform_admin', %s, false)", [""])
    cursor.execute("SELECT set_config('app.audit_returning_id', %s, false)", [""])
    cursor.close()


def test_audit_table_forces_rls_for_non_superuser_role():
    _ensure_app_role()


def test_app_role_cannot_read_other_tenant_audit_events():
    _ensure_app_role()
    owner_a = create_user(email="audit-rls-a@example.com")
    owner_b = create_user(email="audit-rls-b@example.com")
    studio_a = Organization.objects.create(
        owner_type="business",
        legal_name="Studio A LLC",
        display_name="Studio A",
        created_by=owner_a,
        status="active",
    )
    studio_b = Organization.objects.create(
        owner_type="business",
        legal_name="Studio B LLC",
        display_name="Studio B",
        created_by=owner_b,
        status="active",
    )
    event_a = record_event(action="organization.created", actor=owner_a, organization_id=studio_a.id)
    event_b = record_event(action="organization.created", actor=owner_b, organization_id=studio_b.id)
    platform_event = record_event(action="platform.feature_flag.updated")

    cursor = _as_app_role(organization_id=str(studio_a.id), user_id=str(owner_a.id))
    try:
        cursor.execute("SELECT id FROM audit_auditevent ORDER BY created_at")
        visible = {str(row[0]) for row in cursor.fetchall()}
    finally:
        _reset_role(cursor)

    assert str(event_a.id) in visible
    assert str(event_b.id) not in visible
    assert str(platform_event.id) not in visible


def test_app_role_without_context_cannot_read_audit_events():
    _ensure_app_role()
    owner = create_user(email="audit-rls-none@example.com")
    record_event(action="auth.login.failed", metadata={"email": owner.email})
    record_event(action="auth.login", actor=owner)

    cursor = _as_app_role()
    try:
        cursor.execute("SELECT count(*) FROM audit_auditevent")
        count = cursor.fetchone()[0]
    finally:
        _reset_role(cursor)

    assert count == 0


def test_platform_admin_context_can_read_all_audit_events():
    _ensure_app_role()
    admin = create_super_admin(email="audit-rls-admin@example.com")
    owner = create_user(email="audit-rls-owner@example.com")
    studio = Organization.objects.create(
        owner_type="individual",
        legal_name="Owner Studio",
        display_name="Owner Studio",
        created_by=owner,
        status="active",
    )
    failed = record_event(action="auth.login.failed", metadata={"email": "missing@example.com"})
    tenant = record_event(action="organization.created", actor=owner, organization_id=studio.id)

    cursor = _as_app_role(user_id=str(admin.id), platform_admin="true")
    try:
        cursor.execute("SELECT id FROM audit_auditevent")
        visible = {str(row[0]) for row in cursor.fetchall()}
    finally:
        _reset_role(cursor)

    assert str(failed.id) in visible
    assert str(tenant.id) in visible


def test_app_role_can_write_anonymous_and_authenticated_audit_events():
    _ensure_app_role()
    owner = create_user(email="audit-rls-writer@example.com")
    cursor = _as_app_role()
    try:
        failed = record_event(action="auth.login.failed", metadata={"email": owner.email})
        cursor.execute("SELECT id FROM audit_auditevent WHERE id = %s", [str(failed.id)])
        anonymous_visible = cursor.fetchall()
        cursor.execute("SELECT set_config('app.user_id', %s, false)", [str(owner.id)])
        logged_in = record_event(action="auth.login", actor=owner)
        cursor.execute("SELECT id FROM audit_auditevent WHERE id IN (%s, %s)", [str(failed.id), str(logged_in.id)])
        visible = {str(row[0]) for row in cursor.fetchall()}
    finally:
        _reset_role(cursor)

    assert failed.id
    assert anonymous_visible == []
    assert str(failed.id) not in visible
    assert str(logged_in.id) in visible


def test_app_role_can_write_impersonation_end_event_without_platform_admin_context():
    _ensure_app_role()
    admin = create_super_admin(email="audit-rls-impersonation-admin@example.com")
    owner = create_user(email="audit-rls-impersonation-owner@example.com")
    studio = Organization.objects.create(
        owner_type="business",
        legal_name="Impersonation RLS LLC",
        display_name="Impersonation RLS",
        created_by=owner,
        status="active",
    )
    cursor = _as_app_role(organization_id=str(studio.id), user_id=str(owner.id))
    try:
        ended = record_event(
            action="platform.support.impersonation_ended",
            actor=admin,
            organization_id=studio.id,
            metadata={"reason": "Support finished"},
        )
        cursor.execute("SELECT id FROM audit_auditevent WHERE id = %s", [str(ended.id)])
        visible = cursor.fetchone()
    finally:
        _reset_role(cursor)

    assert ended.id
    assert visible is not None


def test_app_role_cannot_rewrite_or_delete_audit_events():
    _ensure_app_role()
    owner = create_user(email="audit-rls-append@example.com")
    event = record_event(action="auth.login", actor=owner)
    cursor = _as_app_role(user_id=str(owner.id), platform_admin="true")
    try:
        try:
            with transaction.atomic():
                cursor.execute("UPDATE audit_auditevent SET action = %s WHERE id = %s", ["tampered", str(event.id)])
            rewritten = True
        except DatabaseError:
            rewritten = False
        try:
            with transaction.atomic():
                cursor.execute("DELETE FROM audit_auditevent WHERE id = %s", [str(event.id)])
            deleted = True
        except DatabaseError:
            deleted = False
        cursor.execute("UPDATE audit_auditevent SET actor_id = NULL WHERE id = %s", [str(event.id)])
        cursor.execute("RESET ROLE")
        cursor.execute("SELECT actor_id, action FROM audit_auditevent WHERE id = %s", [str(event.id)])
        actor_id, action = cursor.fetchone()
    finally:
        _reset_role(cursor)

    assert rewritten is False
    assert deleted is False
    assert actor_id is None
    assert action == "auth.login"


def test_failed_sign_in_and_studio_login_still_write_audit_events(csrf_client):
    owner = create_user(email="audit-write-owner@example.com")
    failed = login(csrf_client, owner.email, password="WrongPassword123")
    assert failed.status_code == 401
    assert AuditEvent.objects.filter(action="auth.login.failed", metadata__email=owner.email).exists()

    success = login(csrf_client, owner.email)
    assert success.status_code == 200
    assert AuditEvent.objects.filter(action="auth.login", actor=owner).exists()


def test_support_impersonation_audit_events_remain_visible_to_super_admin(csrf_client):
    admin = create_super_admin(email="audit-rls-support@example.com")
    owner = create_user(email="audit-rls-support-owner@example.com")
    studio = Organization.objects.create(
        owner_type="business",
        legal_name="Support Studio LLC",
        display_name="Support Studio",
        created_by=owner,
        status="active",
    )
    from apps.tenancy.models import OrganizationMembership

    OrganizationMembership.objects.create(
        user=owner,
        organization=studio,
        role="owner",
        status="active",
        branch_scope="all",
    )
    assert platform_login(csrf_client, admin.email).status_code == 200
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    started = csrf_client.post(
        "/api/v1/platform/support/impersonation/",
        {
            "organizationId": str(studio.id),
            "userId": str(owner.id),
            "reason": "Audit RLS support check",
            "confirmed": True,
        },
        format="json",
    )
    assert started.status_code == 201
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    ended = csrf_client.post(
        "/api/v1/platform/support/impersonation/end/",
        {"reason": "Audit RLS support finished"},
        format="json",
    )
    assert ended.status_code == 200
    assert AuditEvent.objects.filter(action="platform.support.impersonation_started", organization_id=studio.id).exists()
    assert AuditEvent.objects.filter(action="platform.support.impersonation_ended", organization_id=studio.id).exists()

    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    explorer = csrf_client.get("/api/v1/platform/audit/events/?q=impersonation")
    assert explorer.status_code == 200
    actions = {item["action"] for item in explorer.data["data"]}
    assert "platform.support.impersonation_started" in actions
    assert "platform.support.impersonation_ended" in actions
    assert "password" not in str(explorer.data).lower()
    assert "client" not in str(explorer.data).lower()


def test_studio_user_cannot_open_platform_audit_or_export(csrf_client):
    owner = create_user(email="audit-rls-denied@example.com")
    login(csrf_client, owner.email)
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    assert csrf_client.get("/api/v1/platform/audit/events/").status_code == 403
    assert csrf_client.get("/api/v1/platform/audit/export/").status_code == 403
    assert csrf_client.post("/api/v1/platform/audit/export/", {"reason": "Need a copy"}, format="json").status_code == 403
