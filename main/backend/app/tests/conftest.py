import pytest
from django.contrib.auth import get_user_model
from django.test import Client
from rest_framework.test import APIClient
from datetime import date
from app.models import UserStatus, ReportReason, CaseStatus, Admin, ModerationActions
import uuid

User = get_user_model()

@pytest.fixture
def api_client():
    return APIClient()

@pytest.fixture
def user_status():
    """Create a default user status"""
    status, created = UserStatus.objects.get_or_create(status="active")
    return status

@pytest.fixture
def test_user(user_status, db):
    """Create a test user with all required fields and unique email"""
    unique_email = f"testuser_{uuid.uuid4().hex[:8]}@example.com"
    user = User.objects.create_user(
        email=unique_email,
        password='testpass123',
        first_name='Test',
        last_name='User',
        dob=date(1995, 1, 1),
        phone='0400000000',
        status=user_status
    )
    return user

@pytest.fixture
def admin_user(user_status, db):
    """Create an admin user with all required fields and unique email"""
    unique_email = f"admin_{uuid.uuid4().hex[:8]}@example.com"
    user = User.objects.create_superuser(
        email=unique_email,
        password='adminpass123',
        first_name='Admin',
        last_name='User',
        dob=date(1990, 1, 1),
        phone='0400000001',
        status=user_status
    )
    return user

@pytest.fixture
def second_user(user_status, db):
    """Create a second test user with unique email"""
    unique_email = f"testuser2_{uuid.uuid4().hex[:8]}@example.com"
    user = User.objects.create_user(
        email=unique_email,
        password='testpass123',
        first_name='Test2',
        last_name='User2',
        dob=date(1996, 1, 1),
        phone='0400000002',
        status=user_status
    )
    return user

@pytest.fixture
def admin_instance(admin_user):
    """Create or get Admin instance for admin_user"""
    admin_instance, created = Admin.objects.get_or_create(user=admin_user)
    return admin_instance

@pytest.fixture
def report_reason():
    """Create a default report reason"""
    reason, created = ReportReason.objects.get_or_create(reason="Inappropriate content")
    return reason

@pytest.fixture
def case_status():
    """Create a default case status"""
    status, created = CaseStatus.objects.get_or_create(status="Pending")
    return status

@pytest.fixture
def moderation_action():
    """Get or create a default moderation action"""
    try:
        # Try to get an existing action first
        action = ModerationActions.objects.first()
        if not action:
            # If none exist, create a basic one
            action = ModerationActions.objects.create(action="deactivate")
        return action
    except Exception:
        # If ModerationActions has different structure, return None
        return None