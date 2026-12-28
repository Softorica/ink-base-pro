import socket

import redis
from django.conf import settings
from django.db import connection
from django.utils import timezone

from apps.platform import billing

HEALTH_MESSAGE = (
    "Provider health reports live local probes and honest unavailable states. "
    "No webhook success, provider cost, or Stripe account is simulated."
)


def _probe(name, category, status, detail):
    return {
        "name": name,
        "category": category,
        "status": status,
        "detail": detail,
    }


def _postgres():
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
        return _probe("PostgreSQL", "datastore", "healthy", "The application database accepted a live query.")
    except Exception:
        return _probe("PostgreSQL", "datastore", "unavailable", "The application database did not accept a live query.")


def _redis():
    try:
        client = redis.Redis.from_url(settings.REDIS_URL, socket_connect_timeout=1, socket_timeout=1)
        client.ping()
        return _probe("Redis", "datastore", "healthy", "Redis accepted a live ping.")
    except Exception:
        return _probe("Redis", "datastore", "unavailable", "Redis did not accept a live ping.")


def _email():
    backend = settings.EMAIL_BACKEND
    if backend.endswith("locmem.EmailBackend") or backend.endswith("console.EmailBackend"):
        return _probe(
            "Email transport",
            "notifications",
            "local",
            f"This environment uses {backend.split('.')[-1]}. Production SMTP is not being claimed.",
        )
    try:
        with socket.create_connection((settings.EMAIL_HOST, int(settings.EMAIL_PORT)), timeout=1):
            return _probe(
                "Email transport",
                "notifications",
                "healthy",
                "The configured SMTP host accepted a TCP connection. No message was sent.",
            )
    except Exception:
        return _probe(
            "Email transport",
            "notifications",
            "unavailable",
            "The configured SMTP host did not accept a TCP connection.",
        )


def provider_health():
    probes = [_postgres(), _redis(), _email()]
    providers = [
        _probe(
            "Stripe Billing",
            "payments",
            "unconfigured",
            billing.billing_status_message(),
        ),
        _probe(
            "Stripe Connect",
            "payments",
            "unconfigured",
            "Stripe Connect is not configured. No connected-account records exist.",
        ),
        _probe(
            "Stripe webhooks",
            "webhooks",
            "unavailable",
            "No webhook inbox exists. Signed Stripe events cannot be verified in this environment.",
        ),
        _probe(
            "Google / Microsoft / Facebook / Apple",
            "identity",
            "unconfigured",
            "OAuth apps are not configured. Social sign-in stays disabled.",
        ),
        _probe(
            "Provider costs",
            "costs",
            "unavailable",
            "Provider cost records are unavailable until billing providers are connected.",
        ),
    ]
    local_unhealthy = [item for item in probes if item["status"] == "unavailable"]
    return {
        "available": True,
        "checkedAt": timezone.now().isoformat().replace("+00:00", "Z"),
        "message": HEALTH_MESSAGE,
        "localHealthy": not local_unhealthy,
        "probes": probes,
        "providers": providers,
    }
