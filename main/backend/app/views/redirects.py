from django.shortcuts import redirect
import os

FRONTEND_URL = os.getenv("PUBLIC_BASE_URL", "http://127.0.0.1:5173")

def activate_redirect(request, uid, token):
    return redirect(f"{FRONTEND_URL}/activate/{uid}/{token}")

def reset_password_redirect(request, uid, token):
    return redirect(f"{FRONTEND_URL}/reset-password/{uid}/{token}")