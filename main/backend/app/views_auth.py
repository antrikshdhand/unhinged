from django.conf import settings
from django.http import HttpResponse
from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.exceptions import AuthenticationFailed

def set_refresh_cookie(response, token):
    max_age = int(settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"].total_seconds())
    response.set_cookie(
        key=settings.REFRESH_COOKIE_NAME,
        value=token,
        max_age=max_age,
        path=settings.REFRESH_COOKIE_PATH,
        domain=settings.REFRESH_COOKIE_DOMAIN,
        secure=settings.REFRESH_COOKIE_SECURE,
        httponly=True,
        samesite=settings.REFRESH_COOKIE_SAMESITE
    )

def delete_refresh_cookie(response):
    response.delete_cookie(
        key=settings.REFRESH_COOKIE_NAME,
        path=settings.REFRESH_COOKIE_PATH,
        domain=settings.REFRESH_COOKIE_DOMAIN
    )

class CookieTokenObtainPairView(TokenObtainPairView):
    '''
    Set HttpOnly refresh cookie and return access
    '''
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        result = super().post(request, *args, **kwargs)
        refresh = result.data.get("refresh")
        access = result.data.get("access")
        if not refresh or not access:
            return result
        response = Response({"access":access}, status=status.HTTP_200_OK)
        set_refresh_cookie(response, refresh)
        return response

class CookieTokenRefreshView(TokenRefreshView):
    '''
    Read refresh from HttpOnly cookie, rotate token, set new cookie, return new access
    '''
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        data = request.data.copy()
        if "refresh" not in data:
            cookie_val = request.COOKIES.get(settings.REFRESH_COOKIE_NAME)
            if not cookie_val:
                raise AuthenticationFailed("No refresh cookie")
            data["refresh"] = cookie_val

        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)

        access = serializer.validated_data["access"]
        new_refresh = serializer.validated_data.get("refresh")

        response = Response({"access":access}, status=status.HTTP_200_OK)
        if new_refresh:
            set_refresh_cookie(response, new_refresh)
        return response
    
class CookieLogoutView(APIView):
    '''
    blacklist current refresh token and delete the cookie
    '''
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        token = request.COOKIES.get(settings.REFRESH_COOKIE_NAME)
        response = Response(status=status.HTTP_204_NO_CONTENT)

        if token:
            try:
                RefreshToken(token).blacklist()
            except Exception:
                pass
        delete_refresh_cookie(response)
        return response