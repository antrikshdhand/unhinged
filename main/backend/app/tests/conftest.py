import pytest
from datetime import timedelta
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

User = get_user_model()

# so test runs with fixture automatically
@pytest.fixture(autouse=True)
def test_overide(settings):

    # Make short lifetimes to test
    settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"]=timedelta(seconds=1)
    settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"]=timedelta(minutes=5)
    settings.SIMPLE_JWT["ROTATE_REFRESH_TOKENS"]=True
    settings.SIMPLE_JWT["BLACKLIST_AFTER_ROTATION"]=True

    # adjust cookie settings for testing
    settings.REFRESH_COOKIE_DOMAIN = getattr(settings, "REFRESH_COOKIE_DOMAIN", None)
    settings.REFRESH_COOKIE_PATH = getattr(settings, "REFRESH_COOKIE_PATH", "/")
    settings.REFRESH_COOKIE_NAME = getattr(settings, "REFRESH_COOKIE_NAME", "refresh")
    settings.REFRESH_COOKIE_SECURE = False
    settings.REFRESH_COOKIE_SAMESITE = getattr(settings, "REFRESH_COOKIE_SAMESITE", "Lax")

    if not hasattr(settings, "DJOSER"):
        settings.DJOSER = {}
    
    settings.DJOSER["SEND_ACTIVATION_EMAIL"] = False
    settings.DJOSER["LOGIN_FIELD"] = "email"
    settings.DJOSER["USER_ID_FIELD"] = "id"

    settings.AXES_ENABLED = False

@pytest.fixture
def api_client():
    return APIClient()

@pytest.fixture
def test_user(db):
    # creating valid user for testing
    user = User.objects.create_user(
        email="user@example.com",
        password="Testing12!",
        first_name="User",
        last_name="Example",
        dob="2000-10-10",
        phone="0987654321"
    )

    if hasattr(user, "is_active"):
        user.is_active = True
    user.save(update_fields=["is_active"] if hasattr(user, "is_active") else None)
    return user