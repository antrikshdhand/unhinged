from django.urls import path
from django.shortcuts import redirect

def activate_redirect(request, uid, token):
    return redirect(f"http://localhost:5173/activate/{uid}/{token}")

def reset_password_redirect(request, uid, token):
    return redirect(f"http://localhost:5173/reset-password/{uid}/{token}")

urlpatterns = [
    path("activate/<str:uid>/<str:token>/", activate_redirect, name="activate-redirect"),
    path("reset-password/<str:uid>/<str:token>/", reset_password_redirect, name="reset-password-redirect"),
]
