from rest_framework.response import Response


def request_id_of(request):
    return getattr(request, "request_id", None)


def success_response(request, data, status=200):
    return Response({"data": data, "requestId": request_id_of(request)}, status=status)


def error_payload(request, code, message, fields=None):
    return {
        "error": {
            "code": code,
            "message": message,
            "fields": fields or {},
        },
        "requestId": request_id_of(request),
    }


def error_response(request, code, message, status, fields=None):
    return Response(error_payload(request, code, message, fields), status=status)
