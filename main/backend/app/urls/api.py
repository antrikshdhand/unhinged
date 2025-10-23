from django.urls import path

from app.views.api import Me
from app.views.base import home

urlpatterns = [
    path("", home, name="home"),
    path("me/", Me.as_view(), name="me"),
]