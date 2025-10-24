from urllib.parse import parse_qs
from channels.middleware import BaseMiddleware
from django.contrib.auth.models import AnonymousUser
from rest_framework_simplejwt.authentication import JWTAuthentication

jwt_auth = JWTAuthentication()

class JWTAuthMiddleware(BaseMiddleware):
    async def __call__(self, scope, receive, send):
        headers = dict(scope.get('headers',[]))
        auth_header = headers.get(b'authorization', b'').decode()
        token = None

        if auth_header.lower().startswith('bearer '):
            token = auth_header.split(' ', 1)[1].strip()
        else:
            qs = parse_qs(scope.get('query_string', b'').decode())
            token = (qs.get('token', [None][0]))
        
        if token:
            try:
                validated = jwt_auth.get_validated_token(token)
                user = jwt_auth.get_user(validated)
                scope['user'] = user
            except Exception:
                scope['user'] = AnonymousUser()
        else:
            scope['user'] = AnonymousUser()
        return await super().__call__(scope, receive, send)