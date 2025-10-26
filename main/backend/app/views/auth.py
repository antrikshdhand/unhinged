from django.conf import settings
from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError, InvalidToken

from app.models import User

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
        samesite=settings.REFRESH_COOKIE_SAMESITE,
    )

def delete_refresh_cookie(response):
    response.delete_cookie(
        key=settings.REFRESH_COOKIE_NAME,
        path=settings.REFRESH_COOKIE_PATH,
        domain=settings.REFRESH_COOKIE_DOMAIN,
        samesite=settings.REFRESH_COOKIE_SAMESITE,
    )

class CookieTokenObtainPairView(TokenObtainPairView):
    '''
    Set HttpOnly refresh cookie and return access
    '''
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        access = data.get("access")
        refresh = data.get("refresh")

        if not access or not refresh:
            return Response({"detail": "Invalid Credentials"}, status=status.HTTP_401_UNAUTHORIZED)
        
        response = Response({"access": access}, status=status.HTTP_200_OK)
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
                return Response(
                    {"detail": "No refresh cookie"},
                    status=status.HTTP_401_UNAUTHORIZED
                )
            data["refresh"] = cookie_val

        serializer = self.get_serializer(data=data)
        try:
            serializer.is_valid(raise_exception=True)
        except (TokenError, InvalidToken, User.DoesNotExist):
            response = Response(
                {"detail": "Invalid or expired refresh token"},
                status=status.HTTP_401_UNAUTHORIZED
            )
            delete_refresh_cookie(response)
            return response
        except Exception as e:
            # Safety fallback to avoid any 500s
            response = Response(
                {"detail": str(e)},
                status=status.HTTP_401_UNAUTHORIZED
            )
            delete_refresh_cookie(response)
            return response

        access = serializer.validated_data["access"]
        new_refresh = serializer.validated_data.get("refresh")

        response = Response({"access": access}, status=status.HTTP_200_OK)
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