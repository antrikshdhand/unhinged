import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from django.utils import timezone
from datetime import date

User = get_user_model()

@pytest.fixture
def api_client():
    return APIClient()

@pytest.fixture
def test_user(db):
    user = User.objects.create_user(
        email="testuser@example.com",
        password="Testing12!",
        first_name="Test",
        last_name="User",
        dob=date(1995, 5, 15),
        phone="1234567890",
    )
    user.is_active = True  
    user.save()
    return user

@pytest.fixture
def admin_user():
    """Create an admin user for testing admin functionality"""
    return User.objects.create_user(
        email="admin@example.com",
        password="AdminPass123!",
        first_name="Admin",
        last_name="User",
        is_staff=True,
        is_superuser=True
    )

@pytest.fixture
def inactive_user():
    """Create an inactive user for testing"""
    user = User.objects.create_user(
        email="inactive@example.com",
        password="InactivePass123!",
        first_name="Inactive",
        last_name="User"
    )
    user.is_active = False
    user.save()
    return user

@pytest.fixture
def multiple_users():
    """Create multiple users for list testing"""
    users = []
    for i in range(5):
        user = User.objects.create_user(
            email=f"user{i}@example.com",
            password="TestPass123!",
            first_name=f"User{i}",
            last_name="Test"
        )
        users.append(user)
    return users