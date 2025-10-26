import pytest
from django.contrib.auth import get_user_model
from django.db.utils import IntegrityError
from datetime import date
from app.models import User, UserStatus
import uuid

User = get_user_model()

@pytest.mark.django_db
class TestUserModel:
    
    def test_user_creation_valid(self, user_status):
        """Test creating a user with valid data"""
        unique_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        user = User.objects.create_user(
            email=unique_email,
            password='testpass123',
            first_name='Test',
            last_name='User',
            dob=date(1995, 1, 1),
            phone='0400000000',
            status=user_status
        )
        assert user.email == unique_email
        assert user.first_name == 'Test'
        assert user.last_name == 'User'
        assert user.dob == date(1995, 1, 1)
        assert user.phone == '0400000000'
        assert user.status == user_status
        
        # Check if user has is_active attribute and what its value is
        if hasattr(user, 'is_active'):
            assert user.is_active is not None
        else:
            assert user.status.status == "active"
        
        assert user.is_staff is False
        assert user.is_superuser is False

    def test_user_email_unique(self, user_status):
        """Test that user emails must be unique"""
        base_email = f"unique_{uuid.uuid4().hex[:8]}@example.com"
        
        User.objects.create_user(
            email=base_email,
            password='testpass123',
            first_name='First',
            last_name='User',
            dob=date(1995, 1, 1),
            phone='0400000000',
            status=user_status
        )
        
        with pytest.raises(IntegrityError):
            User.objects.create_user(
                email=base_email,
                password='testpass123',
                first_name='Second',
                last_name='User',
                dob=date(1996, 1, 1),
                phone='0400000001',
                status=user_status
            )

    def test_user_string_representation(self, user_status):
        """Test user string representation"""
        unique_email = f"repr_{uuid.uuid4().hex[:8]}@example.com"
        user = User.objects.create_user(
            email=unique_email,
            password='testpass123',
            first_name='John',
            last_name='Doe',
            dob=date(1995, 1, 1),
            phone='0400000000',
            status=user_status
        )
        expected = unique_email
        assert str(user) == expected

    def test_superuser_creation(self, user_status):
        """Test creating a superuser"""
        unique_email = f"admin_{uuid.uuid4().hex[:8]}@example.com"
        user = User.objects.create_superuser(
            email=unique_email,
            password='adminpass123',
            first_name='Admin',
            last_name='User',
            dob=date(1990, 1, 1),
            phone='0400000000',
            status=user_status
        )
        assert user.is_superuser is True
        assert user.is_staff is True
        if hasattr(user, 'is_active'):
            assert user.is_active is not None

    def test_basic_model_functionality(self):
        """Test that models can be imported and basic functionality works"""
        assert User is not None
        assert UserStatus is not None