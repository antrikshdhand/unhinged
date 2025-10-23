from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from django.utils import timezone

from .models.user import User 
from .models.admin import ModerationLog, Admin, Report
from .models.moderation_lookups import ModerationActions, CaseStatus
import json

def home(request):
    return render(request, "app/home.html")

@csrf_exempt
@require_http_methods(["GET"])
def admin_users_list(request):
    """API endpoint to get all users for admin dashboard"""
    try:
        users = User.objects.all().order_by('-created_at')
        users_data = []
        
        for user in users:
            # Combine first_name and last_name for display
            full_name = f"{user.first_name} {user.last_name}".strip()
            if not full_name:
                full_name = user.email  # Fallback to email if no name
            
            users_data.append({
                'id': user.id,
                'name': full_name,
                'firstName': user.first_name,
                'lastName': user.last_name,
                'email': user.email,
                'joined': user.created_at.strftime('%Y-%m-%d %H:%M'),
                'lastLogin': user.last_login.strftime('%Y-%m-%d %H:%M') if user.last_login else 'Never',
                'age': user.get_age(),
                'status': 'Active' if user.is_active else 'Inactive',
                'isStaff': getattr(user, 'is_staff', False),
                'isSuperuser': getattr(user, 'is_superuser', False),
            })
        
        response = JsonResponse({'users': users_data})
        response['Access-Control-Allow-Origin'] = '*'
        response['Access-Control-Allow-Methods'] = 'GET'
        response['Access-Control-Allow-Headers'] = 'Content-Type'
        return response
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def admin_set_user_status(request):
    """API endpoint to set a user's active/inactive status and create a moderation log"""
    try:
        data = json.loads(request.body)
        print(data)

        user_id = data.get('user_id')
        moderator_id = data.get('moderator_id')
        status = data.get('status')  # expected values: "Active" or "Inactive"
        reason = data.get('reason', '')

        if not user_id:
            return JsonResponse({'error': 'User ID is required'}, status=400)
        if not moderator_id:
            return JsonResponse({'error': 'Moderator ID is required'}, status=400)
        if not status:
            return JsonResponse({'error': 'Status is required'}, status=400)
        if not reason.strip():
            return JsonResponse({'error': 'Reason is required'}, status=400)

        # Get the target user and moderator
        user = User.objects.get(id=user_id)
        moderator = Admin.objects.get(id=moderator_id)

        # Determine action name for logging
        action_name = 'reactivate' if status.lower() == 'active' else 'deactivate'
        action = ModerationActions.objects.get(action=action_name)

        # Update user status
        user.is_active = status.lower() == 'active'
        user.save()

        # Log moderation action
        moderation_log = ModerationLog.objects.create(
            user_id=user.id,
            moderator_id=moderator.id,
            action=action,
            reason=reason
        )

        message = f"User {user.email} has been set to {status}"
        return JsonResponse({
            'success': True,
            'message': message,
            'moderation_log_id': moderation_log.id
        })

    except User.DoesNotExist:
        return JsonResponse({'error': 'User or moderator not found'}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@require_http_methods(["GET"])
def admin_reports_list(request):
    """API endpoint to get all reports for admin dashboard"""
    try:
        reports = Report.objects.select_related(
            "reporter", "reported", "reason", "case_status"
        ).order_by("-created_at")

        reports_data = []

        for report in reports:
            # Reporter name (fallback to email)
            reporter_name = f"{report.reporter.first_name} {report.reporter.last_name}".strip() or report.reporter.email

            # Reported user name (fallback to email)
            reported_name = f"{report.reported.first_name} {report.reported.last_name}".strip() or report.reported.email

            reports_data.append({
                "id": str(report.id),
                "date": report.created_at.strftime("%Y-%m-%d %H:%M"),
                "reportedUser": reported_name,
                "reportedBy": reporter_name,
                "reason": report.reason.reason,  # e.g., "fake user"
                "description": report.description or "",
                "status": report.case_status.status,  # e.g., "under review"
                "reportedUserId": str(report.reported.id),
                "reporterId": str(report.reporter.id),
                "createdAt": report.created_at,
                "resolvedAt": report.resolved_at or ""
            })

        response = JsonResponse({"reports": reports_data})
        response["Access-Control-Allow-Origin"] = "*"
        response["Access-Control-Allow-Methods"] = "GET"
        response["Access-Control-Allow-Headers"] = "Content-Type"
        return response

    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def admin_update_report_status(request):
    """API endpoint to update a report's case status and mark as resolved"""
    try:
        data = json.loads(request.body)
        print(data)
        report_id = data.get("report_id")
        new_status = data.get("case_status")  # e.g. "Dismissed", "User deactivated"

        if not report_id or not new_status:
            return JsonResponse({"error": "report_id and case_status are required"}, status=400)

        report = Report.objects.get(id=report_id)
        case_status = CaseStatus.objects.get(status=new_status)

        report.case_status = case_status
        report.resolved_at = timezone.now()
        report.save()

        return JsonResponse({
            "success": True,
            "message": f"Report {report_id} updated to {new_status}",
            "report_id": str(report.id),
            "new_status": case_status.status
        })

    except Report.DoesNotExist:
        return JsonResponse({"error": "Report not found"}, status=404)
    except CaseStatus.DoesNotExist:
        return JsonResponse({"error": "Invalid case status"}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)