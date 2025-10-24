# models/chats.py
from django.db import models
from django.conf import settings
from django.utils import timezone
from django.db.models import Prefetch
import uuid

User = settings.AUTH_USER_MODEL

class ChatManager(models.Manager):
    def get_queryset(self):
        return super().get_queryset().prefetch_related(
            Prefetch('members',
                     queryset=Participation.objects
                     .select_related('user')
                     .only('id', 'chat_id', 'user__id', 'user__first_name'),
                     to_attr='prefetched_members',
            )
        )
    
class Chat(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = ChatManager()

class Participation(models.Model):
    user = models.ForeignKey(User, related_name="participation", on_delete=models.CASCADE)
    chat = models.ForeignKey(Chat, related_name="members",on_delete=models.CASCADE)

    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['user', 'chat'], name='unique_user_chat_participation')
        ]

class Message(models.Model):
    id = models.BigAutoField(primary_key=True)
    chat = models.ForeignKey(Chat, related_name="messages", on_delete=models.CASCADE)
    sender = models.ForeignKey(User, related_name="sent_messages", on_delete=models.CASCADE)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    is_delivered = models.BooleanField(default=False)
    delivered_at = models.DateTimeField(null=True, blank=True)

    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=["chat", "is_read"]),
            models.Index(fields=["chat", "created_at"]),
        ]
        ordering = ["-created_at"]
