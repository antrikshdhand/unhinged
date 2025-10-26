from django.urls import path

from app.views_api import (
    ChatListCreateView, MessageListCreateView, 
    MessageRetrieveDestroyView
)

urlpatterns = [
    path('', ChatListCreateView.as_view()),
    path('<uuid:chat_id>/messages/', MessageListCreateView.as_view()),
    path('<uuid:chat_id>/messages/<int:message_id>/', MessageRetrieveDestroyView.as_view()),
]