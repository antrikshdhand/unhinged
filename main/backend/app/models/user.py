from django.conf import settings
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator, RegexValidator
from django.contrib.auth.base_user import BaseUserManager
from django.contrib.auth.models import AbstractUser, PermissionsMixin
from django.contrib import auth

import uuid
from datetime import date

class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, password, **extra):
        if not email:
            raise ValueError("You must provide an email")
        email = self.normalize_email(email).lower()
        user = self.model(email=email, **extra)
        user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_user(self, email, password=None, **extra):
        # setting defualt values
        extra.setdefault("is_active", False)
        extra.setdefault("is_staff", False)
        extra.setdefault("is_superuser", False)
        if "status" not in extra:
                extra["status"], _ = UserStatus.objects.get_or_create(status="signing_up")
        
        return self._create_user(email, password, **extra)
    
    def create_superuser(self, email, password=None, **extra):
        # setting defualt values
        extra.setdefault("is_active", True)
        extra.setdefault("is_staff", True)
        extra.setdefault("is_superuser", True)

        if not extra.get("is_staff") or not extra.get("is_superuser"):
            raise ValueError("Superuser must have is_staff=True and is_superuser=True")
        return self._create_user(email, password, **extra)

valid_phone = RegexValidator(
    regex=r"^\d{10}$", message="Must be a valid phone number"
)
class User(auth.models.AbstractBaseUser, PermissionsMixin):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    first_name = models.CharField(max_length=30)
    last_name = models.CharField(max_length=30)
    dob = models.DateField()
    email = models.EmailField(unique=True)

    phone = models.CharField(max_length=10, validators=[valid_phone]) # Must be 04XXXXXXXX

    status = models.ForeignKey("UserStatus", on_delete=models.PROTECT)    
    profile_photo = models.ForeignKey('ProfilePhoto', null=True, blank=True, on_delete=models.SET_NULL, related_name='+')

    created_at = models.DateTimeField(auto_now_add=True)
    last_active = models.DateTimeField(auto_now=True)

    # Required by Django when extending AbstractBaseUser
    USERNAME_FIELD = "email"
    EMAIL_FIELD = "email"
    REQUIRED_FIELDS = ["first_name", "last_name", "dob"]

    is_active = models.BooleanField(default=False)
    is_staff = models.BooleanField(default=False)

    objects = UserManager()

    def __str__(self):
        return self.email

    def get_age(self):
        """Return the user's age in years, based on their date of birth."""
        today = date.today()
        # Compute age, accounting for whether they've had their birthday yet this year
        return (
            today.year
            - self.dob.year
            - ((today.month, today.day) < (self.dob.month, self.dob.day))
        )

class UserStatus(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    status = models.CharField(max_length=20, unique=True) # "signing_up", "active", "inactive", "suspended", etc.

    def __str__(self): 
        return self.status

class UserDetails(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)

    age = models.PositiveIntegerField(
        null=True,
        blank=True,
        validators=[MinValueValidator(18), MaxValueValidator(90)]
    )
    height_cm = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        validators=[MinValueValidator(100), MaxValueValidator(260)]
    )

    # --- Foreign keys (now nullable like Preferences) ---
    gender = models.ForeignKey("Gender", on_delete=models.PROTECT, null=True, blank=True)
    sexuality = models.ForeignKey("Sexuality", on_delete=models.PROTECT, null=True, blank=True)
    ethnicity = models.ForeignKey("Ethnicity", on_delete=models.PROTECT, null=True, blank=True)
    intentions = models.ForeignKey("DatingIntentions", on_delete=models.PROTECT, null=True, blank=True)
    wam = models.ForeignKey("WAM", on_delete=models.PROTECT, null=True, blank=True)
    degree_level = models.ForeignKey("DegreeLevel", on_delete=models.PROTECT, null=True, blank=True)
    faculty = models.ForeignKey("Faculty", on_delete=models.PROTECT, null=True, blank=True)
    university = models.ForeignKey("University", on_delete=models.PROTECT, null=True, blank=True)
    religion = models.ForeignKey("Religion", on_delete=models.PROTECT, null=True, blank=True)

    # --- Booleans ---
    drink = models.BooleanField(null=True, blank=True)
    smoke = models.BooleanField(null=True, blank=True)
    kids = models.BooleanField(null=True, blank=True)
    international_student = models.BooleanField(null=True, blank=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Details for {self.user.email}"

class UserPreferences(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="preferences"
    )

    min_age = models.PositiveIntegerField(null=True, blank=True)
    max_age = models.PositiveIntegerField(null=True, blank=True)
    min_height = models.PositiveIntegerField(null=True, blank=True)
    max_height = models.PositiveIntegerField(null=True, blank=True)

    gender = models.ForeignKey("app.Gender", null=True, blank=True, on_delete=models.SET_NULL)
    ethnicity = models.ForeignKey("app.Ethnicity", null=True, blank=True, on_delete=models.SET_NULL)
    intentions = models.ForeignKey("app.DatingIntentions", null=True, blank=True, on_delete=models.SET_NULL)
    wam = models.ForeignKey("app.WAM", null=True, blank=True, on_delete=models.SET_NULL)
    degree_level = models.ForeignKey("app.DegreeLevel", null=True, blank=True, on_delete=models.SET_NULL)
    faculty = models.ForeignKey("app.Faculty", null=True, blank=True, on_delete=models.SET_NULL)
    university = models.ForeignKey("app.University", null=True, blank=True, on_delete=models.SET_NULL)
    religion = models.ForeignKey("app.Religion", null=True, blank=True, on_delete=models.SET_NULL)

    drink = models.BooleanField(default=False)
    smoke = models.BooleanField(default=False)
    kids = models.BooleanField(default=False)
    international_student = models.BooleanField(default=False)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Preferences for {self.user.email}"
