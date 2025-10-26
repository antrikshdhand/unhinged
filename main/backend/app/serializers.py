from rest_framework import serializers
from djoser.serializers import UserCreateSerializer as BaseUserCreateSerializer
from djoser.serializers import UserSerializer as BaseUserSerializer

from app.models import (
    User, UserDetails, UserPreferences,
    Gender, Sexuality, Ethnicity, DatingIntentions,
    WAM, DegreeLevel, Faculty, University, Religion,
    ProfilePhoto, Prompt, PromptResponse, CaseStatus, ReportReason,
    Chat, Message, Report
)
from datetime import date

from uuid import UUID

# --------------- USER --------------- #

class CustomUserCreateSerializer(BaseUserCreateSerializer):
    first_name = serializers.CharField(required=True)
    last_name  = serializers.CharField(required=True)
    dob        = serializers.DateField(required=True)
    phone      = serializers.RegexField(regex=r"^\d{10}$", required=True)

    class Meta(BaseUserCreateSerializer.Meta):
        model = User
        fields = ("id", "email", "password", "re_password",
                  "first_name", "last_name", "dob", "phone")


class UserSerializer(BaseUserSerializer):
    admin_id = serializers.SerializerMethodField()

    def get_admin_id(self, obj):
        admin_profile = getattr(obj, "admin_profile", None)
        return str(admin_profile.id) if admin_profile else None

    class Meta(BaseUserSerializer.Meta):
        model = User
        fields = (
            "id",
            "email",
            "first_name",
            "last_name",
            "dob",
            "phone",
            "is_superuser",
            "is_staff",
            "is_active",
            "status",
            "admin_id",
        )       

class UserDetailsSerializer(serializers.ModelSerializer):
    gender = serializers.PrimaryKeyRelatedField(queryset=Gender.objects.all(), allow_null=True)
    sexuality = serializers.PrimaryKeyRelatedField(queryset=Sexuality.objects.all(), allow_null=True)
    ethnicity = serializers.PrimaryKeyRelatedField(queryset=Ethnicity.objects.all(), allow_null=True)
    intentions = serializers.PrimaryKeyRelatedField(queryset=DatingIntentions.objects.all(), allow_null=True)
    wam = serializers.PrimaryKeyRelatedField(queryset=WAM.objects.all(), allow_null=True)
    degree_level = serializers.PrimaryKeyRelatedField(queryset=DegreeLevel.objects.all(), allow_null=True)
    faculty = serializers.PrimaryKeyRelatedField(queryset=Faculty.objects.all(), allow_null=True)
    university = serializers.PrimaryKeyRelatedField(queryset=University.objects.all(), allow_null=True)
    religion = serializers.PrimaryKeyRelatedField(queryset=Religion.objects.all(), allow_null=True)

    class Meta:
        model = UserDetails
        fields = [
            "age", "height_cm", "gender", "sexuality", "ethnicity",
            "intentions", "wam", "drink", "smoke", "kids",
            "degree_level", "faculty", "university",
            "international_student", "religion", "updated_at"
        ]

class UserPreferencesSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserPreferences
        fields = [
            "min_age", "max_age", "min_height", "max_height",
            "gender", "ethnicity", "intentions", "wam",
            "degree_level", "faculty", "university", "religion",
            "drink", "smoke", "kids", "international_student",
            "updated_at"
        ]

    def get_fields(self):
        """ Attach querysets to foreign key fields """
        fields = super().get_fields()
        fields["gender"].queryset = Gender.objects.all()
        fields["ethnicity"].queryset = Ethnicity.objects.all()
        fields["intentions"].queryset = DatingIntentions.objects.all()
        fields["wam"].queryset = WAM.objects.all()
        fields["degree_level"].queryset = DegreeLevel.objects.all()
        fields["faculty"].queryset = Faculty.objects.all()
        fields["university"].queryset = University.objects.all()
        fields["religion"].queryset = Religion.objects.all()
        return fields

class UserProfileSerializer(serializers.ModelSerializer):
    userdetails = UserDetailsSerializer(required=False)
    preferences = UserPreferencesSerializer(required=False)
    admin_id = serializers.SerializerMethodField()

    def get_admin_id(self, obj):
        admin_profile = getattr(obj, "admin_profile", None)
        return str(admin_profile.id) if admin_profile else None

    class Meta:
        model = User
        fields = [
            "id", "email", "first_name", "last_name",
            "dob", "phone", "userdetails", "preferences",
            "is_superuser", "is_staff", "is_active", "status",
            "admin_id"
        ]

    def update(self, instance, validated_data):
        details_data = validated_data.pop("userdetails", None)
        pref_data = validated_data.pop("preferences", None)

        # --- Base user ---
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if details_data:
            details, _ = UserDetails.objects.get_or_create(user=instance)
            for attr, value in details_data.items():
                print(f"Setting {attr} = {value}")
                setattr(details, attr, value)

            if instance.dob:
                today = date.today()
                details.age = (
                    today.year
                    - instance.dob.year
                    - ((today.month, today.day) < (instance.dob.month, instance.dob.day))
                )
            details.save()

        if pref_data:
            prefs, _ = UserPreferences.objects.get_or_create(user=instance)
            for attr, value in pref_data.items():
                setattr(prefs, attr, value)
            prefs.save()

        return instance

class ProfilePhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProfilePhoto
        fields = ["id", "slot", "url", "uploaded_at", "updated_at"]

class PromptSerializer(serializers.ModelSerializer):
    class Meta:
        model = Prompt
        fields = ["id", "question", "category"]


class PromptResponseReadSerializer(serializers.ModelSerializer):
    prompt = PromptSerializer(read_only=True)
    prompt_question = serializers.CharField(source="prompt.question",read_only=True)
    prompt_id = serializers.UUIDField(source="prompt.id",read_only=True)


    class Meta:
        model = PromptResponse
        fields = ["id", "prompt", "prompt_question","prompt_id","response_text", "slot", "created_at", "updated_at"]

class PromptResponseWriteSerializer(serializers.ModelSerializer):
    prompt = serializers.CharField()

    class Meta:
        model = PromptResponse
        fields = ["prompt", "response_text", "slot"]

    def validate_slot(self, value):
        if not (1 <= value <= 5):
            raise serializers.ValidationError("Slot must be between 1 and 5.")
        return value

    def create(self, validated_data):
        """
        Handles saving or updating a prompt response.
        If the prompt is a question text, it auto-creates it.
        If the slot already exists, update instead of creating new.
        """
        user = self.context["request"].user
        prompt_value = validated_data.pop("prompt")

        try:
            prompt_obj = Prompt.objects.get(id=UUID(str(prompt_value)))
        except (ValueError, Prompt.DoesNotExist):
            prompt_obj, _ = Prompt.objects.get_or_create(
                question=prompt_value.strip(),
                defaults={"category": f"Slot {validated_data['slot']}"},
            )

        prompt_response, _ = PromptResponse.objects.update_or_create(
            user=user,
            slot=validated_data["slot"],
            defaults={
                "prompt": prompt_obj,
                "response_text": validated_data.get("response_text", "").strip(),
            },
        )
        return prompt_response

    def to_representation(self, instance):
        """Return the nested prompt with question text."""
        return PromptResponseReadSerializer(instance).data
    

# --------------- CHATS --------------- #

class ChatUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'first_name')
        read_only_fields = fields

class MessageSerializer(serializers.ModelSerializer):
    sender = UserSerializer(read_only=True)

    class Meta:
        model = Message
        fields = ('id', 'chat', 'sender', 'content', 'created_at', 
                  'is_delivered', 'is_read', 'delivered_at', 'read_at')
        read_only_fields = fields

class MessageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ("content",)

class ChatSerializer(serializers.ModelSerializer):

    participants = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    
    class Meta:
        model = Chat
        fields = ('id', 'created_at', 'participants', 'last_message')

    def get_participants(self, obj):
        if hasattr(obj, 'prefetched_members'):
            users = [p.user for p in obj.prefetched_members]
        else:
            users = User.objects.filter(participation__chat=obj).distinct()
        return UserSerializer(users, many=True).data


    def get_last_message(self, obj):
        if hasattr(obj, 'prefetched_messages') and obj.prefetched_messages:
            message = obj.prefetched_messages[0]
        else: 
            message = (obj.messages.select_related('sender').order_by('-created_at').first())
        return MessageSerializer(message).data if message else None
    
class CreateChatSerializer(serializers.ModelSerializer):
    receiver_id = serializers.UUIDField()
    
    class Meta:
        model = Chat
        fields = ('receiver_id',)  

    def validate(self, attrs):
        sender = self.context["request"].user
        receiver_id = attrs["receiver_id"]
        if str(sender.id) == str(receiver_id):
            raise serializers.ValidationError("Cannot chat with yourself.")
        existing_chat = (Chat.objects
            .filter(members__user=sender)
            .filter(members__user_id=receiver_id)
            .distinct()
            .first())
        attrs["existing"] = existing_chat
        return attrs

class ReportReasonSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReportReason
        fields = ["id", "reason"]

class ReportSerializer(serializers.ModelSerializer):
    reporter = serializers.HiddenField(default=serializers.CurrentUserDefault())
    reported = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all()
    )
    reason = serializers.PrimaryKeyRelatedField(queryset=ReportReason.objects.all())
    description = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = Report
        fields = [
            "id",
            "reporter",
            "reported",
            "reason",
            "description",
            "case_status",
            "created_at",
        ]
        read_only_fields = ["id", "created_at", "case_status"]

    def create(self, validated_data):
        reporter = validated_data["reporter"]
        reported = validated_data["reported"]

        if reporter == reported:
            raise serializers.ValidationError("You cannot report yourself.")

        # Default case status = "reported"
        case_status = CaseStatus.objects.get(status="Reported")
        validated_data["case_status"] = case_status

        report = Report.objects.create(**validated_data)
        return report

    def to_representation(self, instance):
        """Customize response format for the frontend."""
        return {
            "id": str(instance.id),
            "reported_user": str(instance.reported.id),
            "reason": instance.reason.reason,
            "status": instance.case_status.status,
            "message": "User successfully reported.",
            "created_at": instance.created_at,
        }