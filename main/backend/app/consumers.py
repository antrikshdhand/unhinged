from asgiref.sync import sync_to_async
import json
import jwt
from channels.generic.websocket import AsyncWebsocketConsumer

from django.conf import settings
from urllib.parse import parse_qs

class ChatConsumer(AsyncWebsocketConsumer):

    async def connect(self):
        query_string = self.scope['query_string'].decode('utf-8')
        params = parse_qs(query_string)
        token = params.get('token', [None])[0]

        if token:
            try:
                decoded_data = jwt.decode(token, settings.SECRET_KEY, algorithms=['HS256'])
                self.user = await self.get_user(decoded_data['user_id'])
                self.scope['user'] = self.user
            except jwt.ExpiredSignatureError:
                await self.close(code=4000)
                return
            except jwt.InvalidTokenError:
                await self.close(code=4001)
                return
        else:
            await self.close(code=4002)
            return
        
        self.chat_id = self.scope['url_route']['kwargs']['chat_id']
        self.room_name = f'chat_{self.chat_id}'

        await self.channel_layer.group_add(
            self.room_name,
            self.channel_name,
        )

        await self.accept()

        user_data = await self.get_user_data(self.user)
        await self.channel_layer.group_send(
            self.room_name,
            {
                'type': 'online_status',
                'online_users': [user_data],
                'status': 'online',
            }
        )

    async def disconnect(self, close_code):
        if hasattr(self, 'room_name'):
            user_data = await self.get_user_data(self.scope['user'])
            await self.channel_layer.group_send(
                self.room_name,
                {
                    'type': 'online_status',
                    'online_users': [user_data],
                    'status': 'offline',
                }
            )

            await self.channel_layer.group_discard(
                self.room_name,
                self.channel_name
            )

    async def receive(self, text_data):
        text_data_json = json.loads(text_data)
        event_type = text_data_json.get('type')

        if event_type == 'chat_message':
            message_content = text_data_json.get('message')
            # user_id = text_data_json.get('user')
            user = self.scope["user"]
            try:
                # user = await self.get_user(user_id)
                chat = await self.get_chat(self.chat_id)
                from serializers import UserSerializer
                user_data = UserSerializer(user).data

                message = await self.save_message(chat, user, message_content)
                await self.channel_layer.group_send(
                    self.room_name,
                    {
                        'type': 'chat_message',
                        'message': message.content,
                        'user': user_data,
                        'timestamp': message.created_at.isoformat(),
                    }
                )
            except Exception as e:
                print(f"Error saving message {e}")
        elif event_type == 'typing':
            try:
                user_data = await self.get_user_data(self.scope['user'])
                receiver_id = text_data_json.get('receiver')

                if receiver_id:
                    if str(receiver_id) != str(self.scope["user"].id):
                        # ok, forward typing signal
                        await self.channel_layer.group_send(
                            self.room_name,
                            {
                                "type": "typing",
                                "user": user_data,
                                "receiver": str(receiver_id),  # forward as string
                                "is_typing": True,
                            },
                        )
                    else:
                        print(f"invalid receiver id: {type(receiver_id)}")
                else:
                    print("No receiver id provided")
            except ValueError as e:
                print(f"Error parsing receiver id: {e}")
            except Exception as e:
                print(f"Error getting user data: {e}")
    
    async def chat_message(self, event):
        message = event['message']
        user = event['user']
        timestamp = event['timestamp']
        await self.send(text_data=json.dumps({
            'type': 'chat_message',
            'message': message,
            'user': user,
            'timestamp': timestamp,
        }))
    
    async def typing(self, event):
        user = event['user']
        receiver = event.get('receiver')
        is_typing = event.get('is_typing', False)
        await self.send(text_data=json.dumps({
            'type': 'typing',
            'user': user,
            'receiver': receiver,
            'is_typing': is_typing,
        }))
    
    async def online_status(self, event):
        await self.send(text_data=json.dumps(event))
    
    @sync_to_async
    def get_user(self, user_id):
        from django.contrib.auth import get_user_model
        return get_user_model().objects.get(id=user_id)

    @sync_to_async
    def get_user_data(self, user):
        from serializers import UserSerializer
        return UserSerializer(user).data
    
    @sync_to_async
    def get_chat(self, chat_id):
        from .models import Chat 
        try:
            return Chat.objects.get(id=chat_id)
        except Chat.DoesNotExist:
            print(f"Chat {chat_id} does not exist")
            return None
        
    @sync_to_async
    def save_message(self, chat, user, content):
        from .models import Message
        return Message.objects.create(
            chat=chat,
            sender=user,
            content=content
        )