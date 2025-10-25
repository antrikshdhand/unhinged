from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import generics, permissions, status
from django.shortcuts import get_object_or_404
from .models import *
from .serializer import *
from rest_framework.exceptions import PermissionDenied
from django.db.models import Prefetch
from django.db import transaction

class Me(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response({"id":str(user.pk), "email":user.email})
    
class ChatListCreateView(generics.ListCreateAPIView):
    serializer_class = ChatSerializer
    permission_classes = [IsAuthenticated]
   
    def get_queryset(self):
        user = self.request.user
        return (
            Chat.objects
            .filter(members__user=user)     
            .distinct()
            .prefetch_related(
                'members__user',
                Prefetch(
                    'messages',
                    queryset=Message.objects
                        .select_related('sender')
                        .order_by('-created_at')
                ),
            )
        )

    def create(self, request, *args, **kargs):

        serializer = CreateChatSerializer(data=request.data, context={'request':request})
        serializer.is_valid(raise_exception=True)

        existing_chat = serializer.validated_data['existing']
        if existing_chat:
            output = ChatSerializer(existing_chat, context={'request':request}).data
            return Response(output, status=status.HTTP_200_OK)
        receiver_id = serializer.validated_data['receiver_id']
        receiver = get_object_or_404(User, id=receiver_id)

        with transaction.atomic():
            chat = Chat.objects.create()
            Participation.objects.bulk_create([
                Participation(user=request.user, chat=chat),
                Participation(user=receiver, chat=chat)
            ])
        output = ChatSerializer(chat, context={'request':request}).data
        return Response(output, status=status.HTTP_201_CREATED)

class MessageListCreateView(generics.ListCreateAPIView):
    permission_classes=[IsAuthenticated]

    def get_queryset(self):
        chat_id = self.kwargs['chat_id']
        chat = self.get_chat(chat_id)

        return (chat.messages
                .select_related('sender')
                .order_by('-created_at'))
        
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return MessageCreateSerializer
        return MessageSerializer
        
    def perform_create(self, serializer):
        print("incoming chat", self.request.data)
        chat_id = self.kwargs['chat_id']
        chat = self.get_chat(chat_id)
        serializer.save(sender=self.request.user, chat=chat)

    def get_chat(self, chat_id):
        chat = get_object_or_404(Chat, id=chat_id)
        if not Participation.objects.filter(chat=chat, user=self.request.user).exists():
            raise PermissionDenied('Not part of chat')
        return chat

class MessageRetrieveDestroyView(generics.RetrieveDestroyAPIView):
        permission_classes = [IsAuthenticated]
        serializer_class = MessageSerializer
        lookup_url_kwarg = 'message_id'

        def get_queryset(self):
            chat_id = self.kwargs['chat_id']
            return Message.objects.filter(chat_id=chat_id).select_related('sender')
        
        def destroy(self, request, *args, **kwargs):
            instance = self.get_object()
            if instance.sender != self.request.user:
                raise PermissionDenied('Not sender of message')
            self.perform_destroy(instance)
            return Response(status=status.HTTP_204_NO_CONTENT)
        