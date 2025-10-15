import re
import time
import pytest
from django.contrib.auth import get_user_model
from django.core import mail
from importlib import reload
from djoser import conf as djoser_conf
from django.test.utils import override_settings
User = get_user_model()

REGISTER_URL = "/api/auth/users/"
ACTIVATION_URL = "/api/auth/users/activation/"
LOGIN_URL = "/api/auth/jwt/create/"
REFRESH_URL = "/api/auth/jwt/refresh/"
LOGOUT_URL = "/api/auth/jwt/logout/"
ME_URL = "/api/me/"

def auth(access):
    return {"HTTP_AUTHORIZATION": f"Bearer {access}"}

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
    '''Testing end-end workflwo for logging in, refreshing cookie, 
    logging out correct workflow and responses'''

    # logging in
    response = api_client.post(LOGIN_URL, {"email": test_user.email, "password": "Testing12!"}, format="json")
    assert response.status_code == 200, response.content
    access = response.json()["access"]

    # cookie is present with the correct flags
    cookie = response.cookies.get(settings.REFRESH_COOKIE_NAME)
    assert cookie is not None, "Login must set a refresh cookie"
    assert bool(cookie["httponly"]) is True
    assert bool(cookie["secure"]) is settings.REFRESH_COOKIE_SECURE
    assert cookie["samesite"].lower() == settings.REFRESH_COOKIE_SAMESITE.lower()
    assert cookie["path"] == settings.REFRESH_COOKIE_PATH

    # protected endpoint works with valid access token
    response = api_client.get(ME_URL, **auth(access))
    assert response.status_code == 200, response.content
    assert response.json()["email"] == test_user.email 

    # let the access token expire, make sure it gets rejected
    time.sleep(2)
    response = api_client.get(ME_URL, **auth(access))
    assert response.status_code in (401, 403), "Expired access token should be rejected"

    # Refresh using the cookie
    response = api_client.post(REFRESH_URL, {}, format="json")
    assert response.status_code == 200, response.content 
    new_access = response.json()["access"]

    rotated = response.cookies.get(settings.REFRESH_COOKIE_NAME)
    if rotated is not None:
        assert rotated.value != cookie.value, "Refresh cookie should rotate with rotatino enabled"
    
    # protected endpoint should work again with new access token
    response = api_client.get(ME_URL, **auth(new_access))
    assert response.status_code == 200, response.content
    assert response.json()["email"] == test_user.email 

    # logging out clears the cookies
    response = api_client.post(LOGOUT_URL, {}, format="json", **auth(new_access))
    assert response.status_code in (201, 204)
    clear = response.cookies.get(settings.REFRESH_COOKIE_NAME)
    assert clear is not None and clear.value == "", "Logout should clear refresh cookie"

    # now refresh should fail
    response = api_client.post(REFRESH_URL, {}, format="json")
    assert response.status_code in (401, 403)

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