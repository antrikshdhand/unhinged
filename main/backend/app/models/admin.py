from django.conf import settings
from django.db import models

import uuid

class Admin(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="admin_profile"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Admin: {self.user.email}"
    
class BlockedUser(models.Model):
    blocker = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name="blocked_by",
        on_delete=models.CASCADE,
    )
    blocked = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name="blocked_user",
        on_delete=models.CASCADE,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("blocker", "blocked")

    def __str__(self):
        return f"{self.blocker.email} blocked {self.blocked.email}"

class Report(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    reporter = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name="reported_by",
        on_delete=models.CASCADE,
    )
    reported = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name="reported_user",
        on_delete=models.CASCADE,
    )

    reason = models.ForeignKey("ReportReason", on_delete=models.PROTECT)
    description = models.TextField(null=True, blank=True)
    case_status = models.ForeignKey("CaseStatus", on_delete=models.PROTECT)
    admin = models.ForeignKey(
        "Admin", on_delete=models.SET_NULL, null=True, blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Report ({self.reason}) - {self.reporter.email} -> {self.reported.email}"

class ModerationLog(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name="moderated_user",
        on_delete=models.CASCADE,
    )
    moderator = models.ForeignKey(
        "Admin",
        related_name="moderated_by",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    action = models.ForeignKey("ModerationActions", on_delete=models.PROTECT)
    reason = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.action} - {self.user.email}"

    