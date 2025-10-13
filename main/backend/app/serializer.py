# app/serializers.py
from djoser.serializers import UserCreateSerializer as BaseUserCreateSerializer
from rest_framework import serializers
from app.models import User

class CustomUserCreateSerializer(BaseUserCreateSerializer):
    first_name = serializers.CharField(required=True)
    last_name  = serializers.CharField(required=True)
    dob        = serializers.DateField(required=True)
    phone      = serializers.RegexField(regex=r"^\d{10}$", required=True)

    class Meta(BaseUserCreateSerializer.Meta):
        model = User
        fields = ("id", "email", "password", "re_password",
                  "first_name", "last_name", "dob", "phone")
