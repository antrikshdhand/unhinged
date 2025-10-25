from django.urls import path

from app.views.api import Me, UpdateProfile,Lookups, UploadPhoto, PromptsView, PromptResponseListView,NextMatch 
from app.views.base import home
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path("", home, name="home"),
    
    path("me/", Me.as_view(), name="me"),
    path("update-profile/", UpdateProfile.as_view(), name="update-profile"),
    path("lookups/", Lookups.as_view(), name="update-profile"),
    path("photos/", UploadPhoto.as_view(), name="photos"),
    path("prompts/", PromptsView.as_view(), name="prompts"),
    path("prompts/responses/", PromptResponseListView.as_view(), name="prompts-responses"),
    path("matches/next/", NextMatch.as_view(), name="next-match"),
    path("upload-photos/", UploadPhoto.as_view(), name="upload-photos"),
]