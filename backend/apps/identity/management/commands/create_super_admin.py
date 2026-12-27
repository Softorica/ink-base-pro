from getpass import getpass

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from apps.audit.services import record_event
from apps.identity.models import User


class Command(BaseCommand):
    help = "Create the initial InkBase Pro Super Admin. The password is never printed."

    def add_arguments(self, parser):
        parser.add_argument("--email", dest="email")
        parser.add_argument("--name", dest="name", default="Platform Owner")

    def handle(self, *args, **options):
        email = (options.get("email") or input("Super Admin email: ")).strip().lower()
        name = (options.get("name") or "Platform Owner").strip()
        if not email:
            raise CommandError("Email is required.")
        if User.objects.filter(email=email).exists():
            raise CommandError("An account with that email already exists.")

        password = getpass("Password: ")
        confirm = getpass("Confirm password: ")
        if password != confirm:
            raise CommandError("Passwords must match.")
        try:
            validate_password(password)
        except ValidationError as exc:
            raise CommandError(" ".join(exc.messages)) from exc

        user = User.objects.create_platform_admin(
            email=email,
            password=password,
            full_name=name,
            terms_version="v4",
        )
        user.email_verified_at = timezone.now()
        user.save(update_fields=["email_verified_at", "updated_at"])
        record_event(action="platform.super_admin.created", actor=user, metadata={"email": user.email})
        self.stdout.write(self.style.SUCCESS(f"Super Admin created for {user.email}."))
