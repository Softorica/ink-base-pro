from django.utils import timezone

from apps.identity.models import UserSession


class SessionActivityMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        session_key = getattr(request.session, "session_key", None)
        if request.user.is_authenticated and session_key:
            tracked = UserSession.objects.filter(session_key=session_key, user=request.user).first()
            if tracked and tracked.revoked_at:
                from django.contrib.auth import logout

                logout(request)
            elif tracked:
                UserSession.objects.filter(pk=tracked.pk).update(last_seen_at=timezone.now())
        return self.get_response(request)
