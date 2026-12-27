from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from apps.identity.demo_seed import DEMO_ACCOUNTS, seed_demo_users


class Command(BaseCommand):
    help = "Create or refresh the five development demo accounts. Passwords are never printed."

    def add_arguments(self, parser):
        parser.add_argument(
            "--allow-demo-seed",
            action="store_true",
            dest="allow_demo_seed",
            help="Explicit development override required when DEBUG is False.",
        )

    def handle(self, *args, **options):
        if not settings.DEBUG and not options["allow_demo_seed"]:
            raise CommandError(
                "Refusing to seed demo users when DEBUG is False. "
                "Pass --allow-demo-seed only against a development database."
            )

        result = seed_demo_users()
        self.stdout.write(self.style.SUCCESS("Demo accounts are ready."))
        for account in DEMO_ACCOUNTS:
            role = account["membership_role"] or account["platform_role"] or account["identity_kind"] or "studio"
            self.stdout.write(f"{account['email']} · {role}")
        self.stdout.write(f"Studio: {result['studio']}")
        self.stdout.write(f"Branch: {result['branch']}")
        if result["created"]:
            self.stdout.write("Created: " + ", ".join(result["created"]))
        if result["updated"]:
            self.stdout.write("Updated: " + ", ".join(result["updated"]))
