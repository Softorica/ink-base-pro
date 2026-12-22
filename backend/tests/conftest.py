import pytest
from django.contrib.auth import get_user_model


def pytest_collection_modifyitems(items):
    for item in items:
        item.add_marker(pytest.mark.django_db)
from django.core import mail
from django.utils import timezone
from rest_framework.test import APIClient

from apps.common.tokens import hash_token
from apps.identity.models import EmailVerificationToken
from apps.tenancy.models import Organization, OrganizationMembership

User = get_user_model()

PASSWORD = "CorrectHorseBattery1"


@pytest.fixture
def api_client():
    return APIClient(enforce_csrf_checks=True)


@pytest.fixture
def csrf_client(api_client):
    response = api_client.get("/api/v1/auth/csrf/")
    token = response.data["data"]["csrfToken"]
    api_client.credentials(HTTP_X_CSRFTOKEN=token)
    return api_client


def create_user(email="owner@example.com", verified=True, password=PASSWORD, name="Studio Owner"):
    user = User.objects.create_user(email=email, password=password, full_name=name, terms_version="v4")
    if verified:
        user.email_verified_at = timezone.now()
        user.save(update_fields=["email_verified_at"])
    return user


def login(client, email, password=PASSWORD, remember=False):
    client.get("/api/v1/auth/csrf/")
    token = client.cookies["inkbase_csrf"].value
    client.credentials(HTTP_X_CSRFTOKEN=token)
    return client.post(
        "/api/v1/auth/login/",
        {"email": email, "password": password, "rememberMe": remember},
        format="json",
    )


@pytest.fixture
def verified_user():
    return create_user()


@pytest.fixture
def authed_client(csrf_client, verified_user):
    response = login(csrf_client, verified_user.email)
    assert response.status_code == 200
    csrf_client.credentials(HTTP_X_CSRFTOKEN=csrf_client.cookies["inkbase_csrf"].value)
    return csrf_client


def latest_mail_token():
    assert mail.outbox
    body = mail.outbox[-1].body
    return body.strip().split("token=")[-1].split()[0]


def issue_verification_token(user):
    raw = "verify-token-value"
    EmailVerificationToken.objects.create(
        user=user,
        token_hash=hash_token(raw),
        expires_at=timezone.now() + timezone.timedelta(hours=1),
    )
    return raw
