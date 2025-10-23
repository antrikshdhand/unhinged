"""
URL configuration for unhinged_core project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from app import views
from app.views_api import Me
from app.views_auth import CookieLogoutView, CookieTokenObtainPairView, CookieTokenRefreshView
from django.shortcuts import redirect
from app.views import home, admin_users_list, admin_reports_list, admin_set_user_status, \
    admin_update_report_status

def activate_redirect(request, uid, token):
    return redirect(f"http://localhost:5173/activate/{uid}/{token}")

def reset_password_redirect(request, uid, token):
    return redirect(f"http://localhost:5173/reset-password/{uid}/{token}")

urlpatterns = [
    path("admin/", admin.site.urls),

    # Main app routes
    path("", include("app.urls.redirects")),
    path("api/", include("app.urls.api")),
    path("api/admin/", include("app.urls.admin_api")),
    path("api/auth/", include("app.urls.auth_api")),
]