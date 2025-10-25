from django.urls import path
from app.views.redirects import activate_redirect, reset_password_redirect

urlpatterns = [
    path("activate/<str:uid>/<str:token>/", activate_redirect, name="activate-redirect"),
    path("reset-password/<str:uid>/<str:token>/", reset_password_redirect, name="reset-password-redirect"),
]
