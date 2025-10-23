# app/serializers.py
from djoser.serializers import UserCreateSerializer as BaseUserCreateSerializer, \
    UserSerializer as BaseUserSerializer
from rest_framework import serializers
from app.models import User

# For registration
class CustomUserCreateSerializer(BaseUserCreateSerializer):
    first_name = serializers.CharField(required=True)
    last_name  = serializers.CharField(required=True)
    dob        = serializers.DateField(required=True)
    phone      = serializers.RegexField(regex=r"^\d{10}$", required=True)

    class Meta(BaseUserCreateSerializer.Meta):
        model = User
        fields = ("id", "email", "password", "re_password",
                  "first_name", "last_name", "dob", "phone")

# For getting a user
class CustomUserSerializer(BaseUserSerializer):
    class Meta(BaseUserSerializer.Meta):
        model = User
        fields = (
            "id",
            "email",
            "first_name",
            "last_name",
            "dob",
            "phone",
            "is_superuser",
            "is_staff",
            "is_active",
            "status", 
        )
