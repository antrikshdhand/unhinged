from django.db.models.signals import post_migrate
from django.dispatch import receiver
from django.conf import settings
from .models import User, Admin, UserStatus

### THIS CODE RUNS AFTER ALL MIGRATIONS HAVE SUCCESSFULLY RUN IN `python manage.py migrate` ###

@receiver(post_migrate)
def create_default_admin(sender, **kwargs):
    """Create a default admin user after migrations."""

    if not User.objects.filter(email="admin@example.com").exists():
        print("Creating default admin account...")

        status, _ = UserStatus.objects.get_or_create(status="active")
        user = User.objects.create_superuser(
            email="admin@example.com",
            password="VERYSTRONGPW",
            first_name="John",
            last_name="Admin",
            dob="1999-01-01",
            status=status,
            phone="0000000000",
        )
        Admin.objects.create(user=user)

        Admin.objects.create(user=user)

        print("Default admin created: admin@example.com with password 'VERYSTRONGPW'")
    else:
        print("Default admin already exists.")
