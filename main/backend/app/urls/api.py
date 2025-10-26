from django.urls import path

from app.views.api import (
    Me, UpdateProfile,Lookups, UploadPhoto, PromptsView, 
    PromptResponseListView, NextMatch, ReportReasonsView, ReportUserView
)
from app.views.base import api_home

urlpatterns = [
    path("", api_home, name="home"),
    
    path("me/", Me.as_view(), name="me"),

    path("update-profile/", UpdateProfile.as_view(), name="update-profile"),
    path("lookups/", Lookups.as_view(), name="update-profile"),
    path("photos/", UploadPhoto.as_view(), name="photos"),
    path("prompts/", PromptsView.as_view(), name="prompts"),
    path("prompts/responses/", PromptResponseListView.as_view(), name="prompts-responses"),
    path("matches/next/", NextMatch.as_view(), name="next-match"),
    path("upload-photos/", UploadPhoto.as_view(), name="upload-photos"),
    path("report-reasons", ReportReasonsView.as_view(), name="report-reasons"),
    path("report", ReportUserView.as_view(), name="report-user"),
]