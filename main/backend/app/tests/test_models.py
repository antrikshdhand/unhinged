import pytest
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.utils import timezone
from datetime import date
from app.models.admin import ModerationLog

User = get_user_model()

@pytest.mark.django_db
class TestUserModel:
    """Test suite for User model"""
    
    def test_user_creation_valid(self):
        """Test creating a user with valid data"""
        user = User.objects.create_user(
            email="newuser@example.com",
            password="ValidPass123!",
            first_name="John",
            last_name="Doe",
            dob=date(1990, 1, 1),
            phone="1234567890"
        )
        
        assert user.email == "newuser@example.com"
        assert user.first_name == "John"
        assert user.last_name == "Doe"
        assert user.is_active is True
        assert user.is_staff is False
        assert user.is_superuser is False
        assert user.check_password("ValidPass123!")
    
    def test_user_email_unique(self):
        """Test that email must be unique"""
        User.objects.create_user(
            email="unique@example.com",
            password="ValidPass123!",
            first_name="First",
            last_name="User"
        )
        
        with pytest.raises(Exception):  # Should raise IntegrityError
            User.objects.create_user(
                email="unique@example.com",  # Duplicate email
                password="ValidPass123!",
                first_name="Second",
                last_name="User"
            )
    
    def test_user_string_representation(self):
        """Test user string representation"""
        user = User.objects.create_user(
            email="test@example.com",
            password="ValidPass123!",
            first_name="Test",
            last_name="User"
        )
        
        # Assuming __str__ returns email or full name
        assert str(user) in ["test@example.com", "Test User"]
    
    def test_superuser_creation(self):
        """Test creating superuser"""
        superuser = User.objects.create_superuser(
            email="admin@example.com",
            password="AdminPass123!",
            first_name="Admin",
            last_name="User"
        )
        
        assert superuser.is_staff is True
        assert superuser.is_superuser is True
        assert superuser.is_active is True

@pytest.mark.django_db
class TestModerationLog:
    """Test suite for ModerationLog model"""
    
    def test_moderation_log_creation(self, test_user, admin_user):
        """Test creating a moderation log entry"""
        log = ModerationLog.objects.create(
            user_id=test_user.id,
            moderator_id=admin_user.id,
            action="user_deactivated",
            reason="Policy violation",
            timestamp=timezone.now()
        )
        
        assert log.user_id == test_user.id
        assert log.moderator_id == admin_user.id
        assert log.action == "user_deactivated"
        assert log.reason == "Policy violation"
        assert log.timestamp is not None
    
    def test_moderation_log_string_representation(self, test_user, admin_user):
        """Test moderation log string representation"""
        log = ModerationLog.objects.create(
            user_id=test_user.id,
            moderator_id=admin_user.id,
            action="user_warned",
            reason="Inappropriate content"
        )
        
        # Test that string representation is meaningful
        log_str = str(log)
        assert "user_warned" in log_str or str(test_user.id) in log_str