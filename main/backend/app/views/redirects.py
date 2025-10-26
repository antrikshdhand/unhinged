from django.shortcuts import redirect

def activate_redirect(request, uid, token):
    return redirect(f"http://localhost:5173/activate/{uid}/{token}")

def reset_password_redirect(request, uid, token):
    return redirect(f"http://localhost:5173/reset-password/{uid}/{token}")
