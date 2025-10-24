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
from app.views_api import Me, ChatListCreateView, MessageListCreateView, MessageRetrieveDestroyView
from app.views_auth import CookieLogoutView, CookieTokenObtainPairView, CookieTokenRefreshView
from django.shortcuts import redirect
from app.views import home, admin_users_list, admin_deactivate_user, admin_reports_list

def activate_redirect(request, uid, token):
    return redirect(f"http://localhost:5173/activate/{uid}/{token}")

def reset_password_redirect(request, uid, token):
    return redirect(f"http://localhost:5173/reset-password/{uid}/{token}")
urlpatterns = [
    path('admin/', admin.site.urls),

    path('', views.home),

    # Djoser registration 
    path("api/auth/", include("djoser.urls")),
    # path("api/auth/", include("djoser.urls.jwt")),
    
    # Cookie JWT endpoints
    path("api/auth/jwt/create/", CookieTokenObtainPairView.as_view(), name="jwt-create"),
    path("api/auth/jwt/refresh/", CookieTokenRefreshView.as_view(), name="jwt-refresh"),
    path("api/auth/jwt/logout/", CookieLogoutView.as_view(), name="jwt-logout"),

    path("api/me/", Me.as_view(), name="me"),
    path("activate/<str:uid>/<str:token>/", activate_redirect, name="activate-redirect"),
    path("reset-password/<str:uid>/<str:token>/", reset_password_redirect, name="reset-password-redirect"),

    path('', home, name='home'),
    path('api/admin/users/', admin_users_list, name='admin_users_list'),
    path('api/admin/users/deactivate/', admin_deactivate_user, name='admin_deactivate_user'),
    path('api/admin/reports/', admin_reports_list, name='admin_reports_list'),

    path('api/chats/', ChatListCreateView.as_view()),
    path('api/chats/<uuid:chat_id>/messages/', MessageListCreateView.as_view()),
    path('api/chats/<uuid:chat_id>/messages/<int:message_id>/', MessageRetrieveDestroyView.as_view()),
]
