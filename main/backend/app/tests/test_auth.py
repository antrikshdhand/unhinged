import re
import time
import pytest
from django.contrib.auth import get_user_model
from django.core import mail
from importlib import reload
from djoser import conf as djoser_conf
from django.test.utils import override_settings
from rest_framework import status
from datetime import timedelta

from rest_framework_simplejwt.tokens import AccessToken

import importlib
User = get_user_model()

REGISTER_URL = "/api/auth/users/"
ACTIVATION_URL = "/api/auth/users/activation/"
LOGIN_URL = "/api/auth/jwt/create/"
REFRESH_URL = "/api/auth/jwt/refresh/"
LOGOUT_URL = "/api/auth/jwt/logout/"
ME_URL = "/api/me/"

def auth(access):
    return {"HTTP_AUTHORIZATION": f"Bearer {access}"}

def as_bool(v):
    return v if isinstance(v, bool) else str(v).lower() in ("1", "true", "yes", "on")

@pytest.mark.django_db
def test_djoser_registration(api_client):
    '''
    Testing the djoser registration ensuring valid endpoints and user is successfully created
    '''

    payload = {
        "email": "test@example.com",
        "password": "Newuser1!",
        "re_password": "Newuser1!",
        "first_name": "Test",
        "last_name": "Example",
        "dob": "2000-10-10",
        "phone": "0987654321"
    }
    
    response = api_client.post(REGISTER_URL, payload, format="json")
    assert response.status_code in (201, 204), response.content
    assert User.objects.filter(email="test@example.com").exists()

@pytest.mark.django_db
def test_login_refresh_logout(api_client, test_user, settings):
    # ---- Login
    response = api_client.post(
        "/api/auth/jwt/create/",
        {"email": test_user.email, "password": "Testing12!"},
        format="json",
    )
    assert response.status_code == status.HTTP_200_OK, response.content
    access = response.json()["access"]

    # cookie flags
    cookie = response.cookies.get(settings.REFRESH_COOKIE_NAME)
    assert cookie is not None, "Login must set a refresh cookie"
    assert bool(cookie["httponly"]) is True
    assert bool(cookie["secure"]) == as_bool(settings.REFRESH_COOKIE_SECURE)
    assert cookie["samesite"].lower() == settings.REFRESH_COOKIE_SAMESITE.lower()
    assert cookie["path"] == settings.REFRESH_COOKIE_PATH

    # valid token works
    r = api_client.get("/api/me/", HTTP_AUTHORIZATION=f"Bearer {access}")
    assert r.status_code == status.HTTP_200_OK, r.content
    assert r.json()["email"] == test_user.email

    # Use an explicitly expired token to assert rejection
    expired = AccessToken.for_user(test_user)
    expired.set_exp(lifetime=timedelta(seconds=-1))  # backdate expiration
    r = api_client.get("/api/me/", HTTP_AUTHORIZATION=f"Bearer {str(expired)}")
    assert r.status_code in (status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN), \
        f"Expected 401/403 for expired token, got {r.status_code} {r.content!r}"

    #Refresh using the cookie-only endpoint
    response = api_client.post("/api/auth/jwt/refresh/", {}, format="json")
    assert response.status_code == status.HTTP_200_OK, response.content
    new_access = response.json()["access"]

    rotated = response.cookies.get(settings.REFRESH_COOKIE_NAME)
    if rotated is not None:
        assert rotated.value != cookie.value  # rotated refresh

    # new access works
    r = api_client.get("/api/me/", HTTP_AUTHORIZATION=f"Bearer {new_access}")
    assert r.status_code == status.HTTP_200_OK, r.content
    assert r.json()["email"] == test_user.email

    # Logout clears cookie
    response = api_client.post("/api/auth/jwt/logout/", {}, format="json",
                               HTTP_AUTHORIZATION=f"Bearer {new_access}")
    assert response.status_code in (status.HTTP_201_CREATED, status.HTTP_204_NO_CONTENT)
    cleared = response.cookies.get(settings.REFRESH_COOKIE_NAME)
    assert cleared is not None and cleared.value == "", "Logout should clear refresh cookie"

    # refresh now fails (no cookie)
    response = api_client.post("/api/auth/jwt/refresh/", {}, format="json")
    assert response.status_code in (status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN)

@pytest.mark.django_db
def test_refresh_need_cookie(api_client):
    '''Call refresh without logging in sould fail'''
    response = api_client.post(REFRESH_URL, {}, format="json")
    assert response.status_code in (400, 401, 403), response.content

@pytest.mark.django_db
def test_activation_email(api_client, settings):
    current = dict(getattr(settings, "DJOSER", {}))
    current.update({
        "SEND_ACTIVATION_EMAIL": True, 
        "ACTIVATION_URL": "activate/{uid}/{token}"
    })

    with override_settings(
        DJOSER = current, 
        EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"
    ):
        reload(djoser_conf)

        payload = {
            "email": "test@example.com",
            "password": "Newuser1!",
            "re_password": "Newuser1!",
            "first_name": "Test",
            "last_name": "Example",
            "dob": "2000-10-10",
            "phone": "0987654321"
        }

        # accep register and send activation email
        response = api_client.post(REGISTER_URL, payload, format="json")
        assert response.status_code in (201, 204), response.content 

        # user exists but is inactive
        user = User.objects.get(email="test@example.com")
        assert user.is_active is False

        # confirm activation email was sent
        assert len(mail.outbox) == 1
        message = mail.outbox[0]
        assert "activate" in message.body.lower() or "activation" in message.subject.lower()

        # get uid and token from email
        message = re.search(r"/activate/(?P<uid>[-\w]+)/(?P<token>[-\w\.]+)/?", message.body)
        assert message, f"Could not find activation link in email: \n{message.body}"
        uid = message.group("uid")
        token = message.group("token")

        response = api_client.post(ACTIVATION_URL, {"uid":uid, "token": token}, format="json")
        assert response.status_code == 204, response.content

        # user should now be active
        user.refresh_from_db()
        assert user.is_active is True