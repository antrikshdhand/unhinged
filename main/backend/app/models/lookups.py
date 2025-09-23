from django.db import models
import uuid

class Gender(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    gender = models.CharField(max_length=20, unique=True)

    def __str__(self): 
        return self.gender

class Sexuality(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    sexuality = models.CharField(max_length=20, unique=True)

    def __str__(self): 
        return self.sexuality

class Ethnicity(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    ethnicity = models.CharField(max_length=40, unique=True)

    def __str__(self): 
        return self.ethnicity

class DatingIntentions(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    intentions = models.CharField(max_length=40, unique=True)

    def __str__(self): 
        return self.intentions

class WAM(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    wam = models.CharField(max_length=15, unique=True)

    def __str__(self): 
        return self.wam

class DegreeLevel(models.Model):
    level_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    degree_level = models.CharField(max_length=15, unique=True)

    def __str__(self): 
        return self.degree_level

class Faculty(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    faculty = models.CharField(max_length=40, unique=True)

    def __str__(self): 
        return self.faculty

class University(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    university = models.CharField(max_length=50, unique=True)

    def __str__(self): 
        return self.university
    
class Religion(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    religion = models.CharField(max_length=50, unique=True)

    def __str__(self): 
        return self.religion
