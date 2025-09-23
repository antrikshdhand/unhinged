from django.conf import settings
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.contrib import auth

import uuid

class User(auth.models.AbstractBaseUser):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    first_name = models.CharField(max_length=30)
    last_name = models.CharField(max_length=30)
    dob = models.DateField()
    email = models.EmailField(unique=True)

    phone = models.CharField(max_length=10) # Must be 04XXXXXXXX

    status = models.ForeignKey("UserStatus", on_delete=models.PROTECT)    
    # profile_photo = # TODO

    created_at = models.DateTimeField(auto_now_add=True)
    last_active = models.DateTimeField(auto_now=True)

    # Required by Django when extending AbstractBaseUser
    USERNAME_FIELD = "email"
    EMAIL_FIELD = "email"
    REQUIRED_FIELDS = ["first_name", "last_name", "dob"]

    is_active = models.BooleanField(default=True)

class UserStatus(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    status = models.CharField(max_length=20, unique=True) # "signing_up", "active", "inactive", "suspended", etc.

    def __str__(self): 
        return self.status

class UserDetails(models.Model):
    # If a User is deleted, so will the UserDetails
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE) 

    age = models.PositiveIntegerField(validators=[MinValueValidator(18), MaxValueValidator(90)])
    height_cm = models.PositiveSmallIntegerField(validators=[MinValueValidator(100), MaxValueValidator(260)])

    # PROTECT will prevent the deletion of a lookup entry until no User references it
    gender = models.ForeignKey("Gender", on_delete=models.PROTECT)
    sexuality = models.ForeignKey("Sexuality", on_delete=models.PROTECT)
    ethnicity = models.ForeignKey("Ethnicity", on_delete=models.PROTECT)
    intentions = models.ForeignKey("DatingIntentions", on_delete=models.PROTECT)
    wam = models.ForeignKey("WAM", on_delete=models.PROTECT)

    drink = models.BooleanField(null=True, blank=True)
    smoke = models.BooleanField(null=True, blank=True)
    kids = models.BooleanField(null=True, blank=True)

    degree_level = models.ForeignKey("DegreeLevel", on_delete=models.PROTECT)
    faculty = models.ForeignKey("Faculty", on_delete=models.PROTECT)
    university = models.ForeignKey("University", on_delete=models.PROTECT)

    international_student = models.BooleanField(null=True, blank=True)

    religion = models.ForeignKey("Religion", on_delete=models.PROTECT)

    created_at = models.DateTimeField(auto_now_add=True) # default now()
    updated_at = models.DateTimeField(auto_now=True) # update on save
