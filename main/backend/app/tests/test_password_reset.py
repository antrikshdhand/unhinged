import re
import pytest
from django.contrib.auth import get_user_model
from django.core import mail
from importlib import reload
from djoser import conf as djoser_conf
from django.test.utils import override_settings
User = get_user_model()

REQUEST_RESET_URL = "/api/auth/users/reset_password/"
CONFIRM_PASSOWRD_RESET_URL = "/api/auth/users/reset_password_confirm/"
LOGIN_URL = "/api/auth/jwt/create/"

@pytest.mark.django_db
def test_activation_email(api_client, settings):

    user = User.objects.create_user(
            email = "test@example.com",
            password = "Newuser1!",
            first_name = "Test",
            last_name = "Example",
            dob = "2000-10-10",
            phone = "0987654321",
            is_active = True
    )

    current = dict(getattr(settings, "DJOSER", {}))
    current["PASSWORD_RESET_CONFIRM_URL"] = "reset-password/{uid}/{token}"

    with override_settings(
        DJOSER = current, 
        EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"
    ):
        reload(djoser_conf)

        # accept register and send activation email
        response = api_client.post(REQUEST_RESET_URL, {"email":user.email}, format="json")
        assert response.status_code in (201, 204), response.content 

        # confirm reset email was sent
        assert len(mail.outbox) == 1, "Password reset email was not sent"
        message = mail.outbox[0]
        # get uid and token from email
        message = re.search(r"/reset-password/(?P<uid>[-\w]+)/(?P<token>[-\w\.]+)/?", message.body)
        assert message, f"Could not find reset link in email: \n{message.body}"
        uid = message.group("uid")
        token = message.group("token")

        new_password = "Newpassword1!"
        response = api_client.post(CONFIRM_PASSOWRD_RESET_URL, {"uid":uid, "token": token, "new_password":new_password}, format="json")
        assert response.status_code == 204, response.content

        # old passowrd should fail
        response = api_client.post(LOGIN_URL, {"email": user.email, "password":  "Newuser1!"})
        assert response.status_code == 401,  "Old password still works, which is incorrect"

        # new password should work
        response = api_client.post(LOGIN_URL, {"email": user.email, "password":  new_password})
        assert response.status_code == 200, response.content
        assert "access" in response.json(), "JWT access token is missing"