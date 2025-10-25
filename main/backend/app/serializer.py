# app/serializer.py
from djoser.serializers import UserCreateSerializer as BaseUserCreateSerializer
from rest_framework import serializers
from app.models import User
from app.models.chats import Chat, Participation, Message

class CustomUserCreateSerializer(BaseUserCreateSerializer):
    first_name = serializers.CharField(required=True)
    last_name  = serializers.CharField(required=True)
    dob        = serializers.DateField(required=True)
    phone      = serializers.RegexField(regex=r"^\d{10}$", required=True)

    class Meta(BaseUserCreateSerializer.Meta):
        model = User
        fields = ("id", "email", "password", "re_password",
                  "first_name", "last_name", "dob", "phone")

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'first_name')
        read_only_fields = fields


class MessageSerializer(serializers.ModelSerializer):
    sender = UserSerializer(read_only=True)

    class Meta:
        model = Message
        fields = ('id', 'chat', 'sender', 'content', 'created_at', 
                  'is_delivered', 'is_read', 'delivered_at', 'read_at')
        read_only_fields = fields

class MessageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ("content",)

class ChatSerializer(serializers.ModelSerializer):

    participants = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    
    class Meta:
        model = Chat
        fields = ('id', 'created_at', 'participants', 'last_message')

    def get_participants(self, obj):
        if hasattr(obj, 'prefetched_members'):
            users = [p.user for p in obj.prefetched_members]
        else:
            users = User.objects.filter(participation__chat=obj).distinct()
        return UserSerializer(users, many=True).data


    def get_last_message(self, obj):
        if hasattr(obj, 'prefetched_messages') and obj.prefetched_messages:
            message = obj.prefetched_messages[0]
        else: 
            message = (obj.messages.select_related('sender').order_by('-created_at').first())
        return MessageSerializer(message).data if message else None
    
class CreateChatSerializer(serializers.ModelSerializer):
    receiver_id = serializers.UUIDField()
    
    class Meta:
        model = Chat
        fields = ('receiver_id',)  

    def validate(self, attrs):
        sender = self.context["request"].user
        receiver_id = attrs["receiver_id"]
        if str(sender.id) == str(receiver_id):
            raise serializers.ValidationError("Cannot chat with yourself.")
        existing_chat = (Chat.objects
            .filter(members__user=sender)
            .filter(members__user_id=receiver_id)
            .distinct()
            .first())
        attrs["existing"] = existing_chat
        return attrs
    