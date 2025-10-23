from django.urls import path
from app.views_api import Me
from app.views import home

urlpatterns = [
    path("", home, name="home"),
    path("me/", Me.as_view(), name="me"),
]