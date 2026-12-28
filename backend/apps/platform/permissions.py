from rest_framework.permissions import BasePermission


class IsSuperAdminIdentity(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_email_verified
            and getattr(user, "is_super_admin", False)
        )


class IsSuperAdmin(IsSuperAdminIdentity):
    def has_permission(self, request, view):
        return super().has_permission(request, view) and bool(getattr(request.user, "mfa_enabled", False))
