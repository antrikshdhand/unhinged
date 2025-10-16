from django.db import models
import uuid

class ModerationActions(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    action = models.CharField(max_length=40, unique=True) # deactivate, reactivate, etc.

    def __str__(self):
        return self.action
    
class CaseStatus(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    status = models.CharField(max_length=40, unique=True) # reported, under review, reviewed

    def __str__(self):
        return self.status

class ReportReason(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    reason = models.CharField(max_length=40, unique=True) # nudity, fake user, offensive

    def __str__(self):
        return self.reason
    

