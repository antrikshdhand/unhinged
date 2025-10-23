import uuid
from django.db import models
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator, MaxValueValidator
class Prompt(models.Model):
    """Prompt templates the product team curates (users respond to these)."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    question = models.CharField(max_length=200, unique=True)
    category = models.CharField(max_length=50, blank=True, null=True)  # e.g. 'fun', 'values'

    def __str__(self):
        return self.question
class PromptResponse(models.Model):
    """
    Exactly 3 answers per user enforced via:
      - slot in {1,2,3}
      - UNIQUE(user, slot)  => at most 3
      - UNIQUE(user, prompt) to avoid duplicate answers to same prompt
    (The “exactly” part is enforced in app logic when ‘publishing’ a profile.)
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    prompt = models.ForeignKey(Prompt, on_delete=models.CASCADE)
    response_text = models.CharField(max_length=70)  # FR-5: 70 chars max
    slot = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(3)],
        help_text="Display position (1..3)."
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["user", "slot"], name="uniq_promptresponse_user_slot"),
            models.UniqueConstraint(fields=["user", "prompt"], name="uniq_promptresponse_user_prompt"),
            models.CheckConstraint(check=models.Q(slot__gte=1, slot__lte=3), name="check_promptresponse_slot_1_3"),
        ]

    def __str__(self):
        return f"{self.user} • {self.prompt} • slot {self.slot}"
class ProfilePhoto(models.Model):
    """
    Each user has exactly six photo slots (1 to 6).

    - Uses URL-based storage (for S3 in AWS)
    - `storage_key` can hold a file key/path if using cloud storage (optional)
    - Enforces unique (user, slot) and slot range 1–6
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="photos",
        help_text="User who owns this photo",
    )
    slot = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(6)],
        help_text="Position in profile grid (1–6)",
    )
    storage_key = models.TextField(
        blank=True,
        null=True,
        help_text="Optional internal storage reference (e.g. S3 key or blob path)",
    )
    url = models.URLField(
        max_length=500,
        help_text="Publicly accessible image URL (max 5MB recommended)",
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta:
        unique_together = ("user", "slot")
        constraints = [
            models.CheckConstraint(
                check=models.Q(slot__gte=1, slot__lte=6),
                name="profilephoto_slot_1_to_6",
            ),
        ]
        ordering = ["user", "slot"]
        verbose_name = "Profile Photo"
        verbose_name_plural = "Profile Photos"

    def clean(self):
        """Validate URL existence and ensure 1 to 6 slot range."""
        if not self.url:
            raise ValidationError("Profile photo must have a valid URL.")
        if not (1 <= self.slot <= 6):
            raise ValidationError("Slot must be between 1 and 6.")

    def __str__(self):
        return f"{self.user.email if hasattr(self.user, 'email') else self.user} • slot {self.slot}"