from django.urls import path, include
from app.views.auth import (
    CookieLogoutView,
    CookieTokenObtainPairView,
    CookieTokenRefreshView,
)

urlpatterns = [
    # Djoser routes
    path("", include("djoser.urls")),

    # JWT cookie-based auth
    path("jwt/create/", CookieTokenObtainPairView.as_view(), name="jwt-create"),
    path("jwt/refresh/", CookieTokenRefreshView.as_view(), name="jwt-refresh"),
    path("jwt/logout/", CookieLogoutView.as_view(), name="jwt-logout"),
]
