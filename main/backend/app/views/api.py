from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import status
from uuid import UUID
from app.serializers import (
    UserSerializer,
    UserProfileSerializer,
    ProfilePhotoSerializer,
    PromptSerializer,
    PromptResponseReadSerializer,
    ReportReasonSerializer,
    ReportSerializer
)
from django.db.models import Q

from app.models import (
    Gender, Sexuality, Ethnicity, DatingIntentions, WAM,
    DegreeLevel, Faculty, University, Religion, ProfilePhoto,
    Prompt, PromptResponse, ReportReason, User, CaseStatus, Report
)
from django.db import IntegrityError, transaction
from rest_framework.parsers import MultiPartParser, FormParser


class Me(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserProfileSerializer(request.user)
        return Response(serializer.data)


# --- Update user profile ---
class UpdateProfile(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        print("Incoming data:", request.data)
        serializer = UserProfileSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Profile updated successfully"})
        print("❌ Serializer errors →", serializer.errors)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# --- Public lookup endpoint for dropdowns ---
class Lookups(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        def serialize(model, id_field="id"):
            # Dynamically pick the correct primary key field
            return [{"id": str(getattr(x, id_field)), "name": str(x)} for x in model.objects.all()]

        return Response({
            "gender": serialize(Gender),
            "sexuality": serialize(Sexuality),
            "ethnicity": serialize(Ethnicity),
            "intentions": serialize(DatingIntentions),
            "wam": serialize(WAM),
            "degree_level": serialize(DegreeLevel, "level_id"),  
            "faculty": serialize(Faculty),
            "university": serialize(University),
            "religion": serialize(Religion),
        })

class UploadPhoto(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        photos = ProfilePhoto.objects.filter(user=request.user)
        serializer = ProfilePhotoSerializer(photos, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ProfilePhotoSerializer(data=request.data, context={"request": request})
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request):
        """
        Delete a user's photo by slot or photo_id.
        Expected payload: {"slot": 1} or {"photo_id": "<uuid>"}
        """
        photo_id = request.data.get("photo_id")
        slot = request.data.get("slot")

        try:
            if photo_id:
                photo = ProfilePhoto.objects.get(id=photo_id, user=request.user)
            elif slot:
                photo = ProfilePhoto.objects.get(slot=slot, user=request.user)
            else:
                return Response({"error": "Must include 'photo_id' or 'slot'."}, status=400)

            photo.delete()
            return Response({"message": "Photo deleted successfully."}, status=200)
        except ProfilePhoto.DoesNotExist:
            return Response({"error": "Photo not found."}, status=404)

class PromptsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        prompts = Prompt.objects.all()
        serializer = PromptSerializer(prompts, many=True)
        return Response(serializer.data)

class PromptResponseListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Fetch user’s saved responses (with question text)."""
        responses = PromptResponse.objects.filter(user=request.user).select_related("prompt")
        serializer = PromptResponseReadSerializer(responses, many=True)
        return Response(serializer.data)

    @transaction.atomic
    def post(self, request):
        """
        Create or update user's response.
        Ensures the question (Prompt) is saved to DB.
        """
        user = request.user
        data = request.data
        slot = int(data.get("slot", 0))
        question_text = str(data.get("prompt", "")).strip()
        response_text = str(data.get("response_text", "")).strip()

        if not question_text or not slot:
            return Response({"error": "Missing prompt or slot."}, status=400)

        prompt_obj = None
        try:
            uuid_val = UUID(str(question_text))
            prompt_obj = Prompt.objects.get(id=uuid_val)
        except (ValueError, Prompt.DoesNotExist):
            
            prompt_obj, created = Prompt.objects.get_or_create(
                question=question_text,
                defaults={"category": f"Slot {slot}"}
            )
            if created:
                print(f"Prompt created: {prompt_obj.question}")
            else:
                print(f"ℹ Using existing prompt: {prompt_obj.question}")

        prompt_response, created_resp = PromptResponse.objects.update_or_create(
            user=user,
            slot=slot,
            defaults={
                "prompt": prompt_obj,
                "response_text": response_text,
            },
        )

        print(f"💾 Saved: {prompt_obj.question} -> {response_text}")

        serializer = PromptResponseReadSerializer(prompt_response)
        return Response(serializer.data, status=status.HTTP_201_CREATED if created_resp else status.HTTP_200_OK)
    
        

class NextMatch(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        prefs = getattr(user, "preferences", None)
        if not prefs:
            return Response({"detail": "No preferences set."}, status=400)

        
        filters = Q()
        if prefs.gender_id:
            filters |= Q(userdetails__gender_id=prefs.gender_id)
        if prefs.ethnicity_id:
            filters |= Q(userdetails__ethnicity_id=prefs.ethnicity_id)
        if prefs.university_id:
            filters |= Q(userdetails__university_id=prefs.university_id)
        if prefs.intentions_id:
            filters |= Q(userdetails__intentions_id=prefs.intentions_id)
        if prefs.religion_id:
            filters |= Q(userdetails__religion_id=prefs.religion_id)
        if prefs.degree_level_id:
            filters |= Q(userdetails__degree_level_id=prefs.degree_level_id)
        if prefs.min_age:
            filters |= Q(userdetails__age__gte=prefs.min_age)
        if prefs.max_age:
            filters |= Q(userdetails__age__lte=prefs.max_age)

        qs = (
            User.objects.filter(filters)
            .exclude(id=user.id)
            .exclude(is_superuser=True)
            .exclude(is_staff=True)
            .select_related("userdetails")
            .distinct()
        )

        if not qs.exists():
            return Response({"detail": "No matching profiles found."}, status=404)

        
        after = request.query_params.get("after")
        if after:
            
            ordered = qs.order_by("id")
            next_qs = ordered.filter(id__gt=after)
            if not next_qs.exists():
                next_qs = ordered  
            next_user = next_qs.first()
        else:
            
            next_user = qs.order_by("?").first()

        
        photos = ProfilePhoto.objects.filter(user=next_user).order_by("slot")
        prompts = (
            PromptResponse.objects.filter(user=next_user)
            .select_related("prompt")
            .order_by("slot")
        )

        profile_data = UserProfileSerializer(next_user).data
        photos_data = ProfilePhotoSerializer(photos, many=True).data
        prompts_data = PromptResponseReadSerializer(prompts, many=True).data

        return Response({
            "cursor": str(next_user.id),            
            "profile": profile_data,
            "photos": photos_data,
            "prompts": prompts_data,
        })

class ReportReasonsView(APIView):
    permission_classes = [AllowAny] 

    def get(self, request):
        """Return list of all report reasons for dropdown."""
        reasons = ReportReason.objects.all().order_by("reason")
        serializer = ReportReasonSerializer(reasons, many=True)
        return Response(serializer.data)

class ReportUserView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        """
        Create a new user report.
        Expected payload:
        {
            "reported": "<UUID of reported user>",
            "reason": "<UUID of ReportReason>",
            "description": "<optional text>"
        }
        """
        serializer = ReportSerializer(data=request.data, context={"request": request})
        if serializer.is_valid():
            report = serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)