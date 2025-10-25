import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from django.utils import timezone
from datetime import date

from app.models import User
from app.models.chats import Chat, Participation, Message

@pytest.fixture
def api_client():
    return APIClient()

@pytest.fixture
def _mk_user(db):
    """Factory to create a valid user with required fields"""
    def _create(email, first_name="A", last_name="User"):
        return User.objects.create_user(
            email=email,
            password="Testing12!",
            first_name=first_name,
            last_name=last_name,
            dob=date(1995, 1, 1),      
            phone="0123456789",          
        )
    return _create

@pytest.fixture
def user_a(_mk_user):
    return _mk_user("a@example.com", first_name="A")

@pytest.fixture
def user_b(_mk_user):
    return _mk_user("b@example.com", first_name="B")

@pytest.fixture
def user_c(_mk_user):
    return _mk_user("c@example.com", first_name="C")

@pytest.fixture
def chat_ab(user_a, user_b):
    chat = Chat.objects.create()
    Participation.objects.bulk_create([
        Participation(user=user_a, chat=chat),
        Participation(user=user_b, chat=chat),
    ])
    return chat


@pytest.mark.django_db
def test_list_chats_returns_only_mine(api_client, user_a, user_b, user_c, chat_ab):
    # Add another chat B<->C to ensure A doesn't see it
    chat_bc = Chat.objects.create()
    Participation.objects.bulk_create([
        Participation(user=user_b, chat=chat_bc),
        Participation(user=user_c, chat=chat_bc),
    ])

    api_client.force_authenticate(user=user_a)
    url = "/api/chats/"
    resp = api_client.get(url)

    assert resp.status_code == status.HTTP_200_OK
    ids = {str(c["id"]) for c in resp.json()}
    assert str(chat_ab.id) in ids
    assert str(chat_bc.id) not in ids


@pytest.mark.django_db
def test_create_chat_reuses_existing(api_client, user_a, user_b, chat_ab):
    api_client.force_authenticate(user=user_a)
    url = "/api/chats/"
    resp = api_client.post(url, {"receiver_id": str(user_b.id)}, format="json")
    # Existing chat returns 200 (as per your view)
    assert resp.status_code == status.HTTP_200_OK
    assert resp.json()["id"] == str(chat_ab.id)


@pytest.mark.django_db
def test_create_new_chat(api_client, user_a, user_c):
    api_client.force_authenticate(user=user_a)
    url = "/api/chats/"
    resp = api_client.post(url, {"receiver_id": str(user_c.id)}, format="json")
    assert resp.status_code == status.HTTP_201_CREATED
    cid = resp.json()["id"]
    assert Chat.objects.filter(id=cid).exists()
    # Both members should be added
    chat = Chat.objects.get(id=cid)
    members = set(chat.members.values_list("user_id", flat=True))
    assert members == {user_a.id, user_c.id}


@pytest.mark.django_db
def test_cannot_chat_with_self(api_client, user_a):
    api_client.force_authenticate(user=user_a)
    url = "/api/chats/"
    resp = api_client.post(url, {"receiver_id": str(user_a.id)}, format="json")
    assert resp.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
def test_list_messages_only_for_participants(api_client, user_a, user_b, user_c, chat_ab):
    # Seed a message
    Message.objects.create(chat=chat_ab, sender=user_a, content="hello")

    # Participant can list
    api_client.force_authenticate(user=user_a)
    url = f"/api/chats/{chat_ab.id}/messages/"
    ok = api_client.get(url)
    assert ok.status_code == status.HTTP_200_OK
    assert ok.json()[0]["content"] == "hello"

    # Non-participant gets 403
    api_client.force_authenticate(user=user_c)
    forbidden = api_client.get(url)
    assert forbidden.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
def test_send_and_delete_message(api_client, user_a, user_b, chat_ab):
    api_client.force_authenticate(user=user_a)
    list_url = f"/api/chats/{chat_ab.id}/messages/"
    create = api_client.post(list_url, {"content": "hey"}, format="json")
    assert create.status_code == status.HTTP_201_CREATED

    lst = api_client.get(list_url).json()
    assert any(m["content"] == "hey" for m in lst)
    msg_id = next(m["id"] for m in lst if m["content"] == "hey")

    # continue the rest of the test (delete etc.)
    delete = api_client.delete(f"{list_url}{msg_id}/")
    assert delete.status_code == status.HTTP_204_NO_CONTENT

