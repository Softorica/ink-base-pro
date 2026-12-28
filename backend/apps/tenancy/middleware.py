from django.db import connection


class TenantContextMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        organization_id = ""
        user_id = ""
        platform_admin = ""
        if getattr(request, "user", None) is not None and request.user.is_authenticated:
            user_id = str(request.user.id)
            organization_id = request.session.get("active_organization_id") or ""
            if getattr(request.user, "is_super_admin", False) and getattr(request.user, "mfa_enabled", False):
                platform_admin = "true"
        request.organization_id = organization_id or None
        self._set_db_context(organization_id, user_id, platform_admin)
        try:
            return self.get_response(request)
        finally:
            self._set_db_context("", "", "")

    def _set_db_context(self, organization_id, user_id, platform_admin):
        if connection.vendor != "postgresql":
            return
        with connection.cursor() as cursor:
            cursor.execute("SELECT set_config('app.organization_id', %s, false)", [organization_id])
            cursor.execute("SELECT set_config('app.user_id', %s, false)", [user_id])
            cursor.execute("SELECT set_config('app.platform_admin', %s, false)", [platform_admin])
            cursor.execute("SELECT set_config('app.audit_returning_id', %s, false)", [""])
