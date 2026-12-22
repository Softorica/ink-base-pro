from rest_framework import status
from rest_framework.exceptions import (
    AuthenticationFailed,
    NotAuthenticated,
    PermissionDenied,
    Throttled,
    ValidationError,
)
from rest_framework.views import exception_handler

from apps.common.responses import error_payload


class ApiError(Exception):
    def __init__(self, code, message, status_code=status.HTTP_400_BAD_REQUEST, fields=None):
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code
        self.fields = fields or {}


def api_exception_handler(exc, context):
    request = context.get("request")

    if isinstance(exc, ApiError):
        from rest_framework.response import Response

        return Response(
            error_payload(request, exc.code, exc.message, exc.fields),
            status=exc.status_code,
        )

    response = exception_handler(exc, context)
    if response is None:
        return None

    code = "REQUEST_ERROR"
    message = "The request could not be completed."
    fields = {}

    if isinstance(exc, ValidationError):
        code = "VALIDATION_ERROR"
        message = "Check the highlighted fields and try again."
        fields = response.data if isinstance(response.data, dict) else {"nonFieldErrors": response.data}
        response.status_code = status.HTTP_422_UNPROCESSABLE_ENTITY
    elif isinstance(exc, (NotAuthenticated, AuthenticationFailed)):
        code = "AUTH_REQUIRED"
        message = "Sign in to continue."
        response.status_code = status.HTTP_401_UNAUTHORIZED
    elif isinstance(exc, PermissionDenied):
        code = "FORBIDDEN"
        message = "You do not have access to this action."
        response.status_code = status.HTTP_403_FORBIDDEN
    elif isinstance(exc, Throttled):
        code = "RATE_LIMITED"
        message = "Too many attempts; try later."
        response.status_code = status.HTTP_429_TOO_MANY_REQUESTS

    response.data = error_payload(request, code, message, fields)
    return response
