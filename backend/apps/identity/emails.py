from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail


@shared_task
def send_transactional_email(subject, message, recipient):
    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[recipient],
        fail_silently=False,
    )


def queue_email(subject, message, recipient):
    send_transactional_email.delay(subject, message, recipient)
