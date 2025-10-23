from django.shortcuts import render
from django.contrib.admin.views.decorators import staff_member_required
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from django.utils import timezone
from .models.user import User 
from .models.admin import ModerationLog, Admin
import json

def home(request):
    return render(request, "app/home.html")

@csrf_exempt
@staff_member_required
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
                'age': getattr(user, 'age', None),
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
@staff_member_required
@require_http_methods(["POST"])
def admin_deactivate_user(request):
    """API endpoint to deactivate a user account and create moderation log"""
    try:
        data = json.loads(request.body)
        user_id = data.get('user_id')
        moderator_id = data.get('moderator_id')
        reason = data.get('reason', '')
        
        if not user_id:
            return JsonResponse({'error': 'User ID is required'}, status=400)
        
        if not moderator_id:
            return JsonResponse({'error': 'Moderator ID is required'}, status=400)
        
        if not reason.strip():
            return JsonResponse({'error': 'Reason is required'}, status=400)
        
        # Get the user to deactivate
        user = User.objects.get(id=user_id)
        
        # Get the moderator (admin user)
        moderator = Admin.objects.get(id=moderator_id)
        
        # Deactivate the user
        user.is_active = False
        user.save()
        
        # Create moderation log entry
        moderation_log = ModerationLog.objects.create(
            user_id=user_id,
            moderator_id=moderator_id,
            action='user_deactivated',
            reason=reason,
            timestamp=timezone.now()
        )
        
        response = JsonResponse({
            'success': True,
            'message': f'User {user.email} has been deactivated',
            'moderation_log_id': moderation_log.id
        })
        response['Access-Control-Allow-Origin'] = '*'
        response['Access-Control-Allow-Methods'] = 'POST'
        response['Access-Control-Allow-Headers'] = 'Content-Type'
        return response
        
    except User.DoesNotExist:
        return JsonResponse({'error': 'User or moderator not found'}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@staff_member_required
@require_http_methods(["GET"])
def admin_reports_list(request):
    """API endpoint to get all reports for admin dashboard"""
    try:
        from .models.admin import Report  
        
        reports = Report.objects.all().order_by('-created_at')
        reports_data = []
        
        for report in reports:
            # Get reported user name
            reported_user_name = f"{report.reported_user.first_name} {report.reported_user.last_name}".strip()
            if not reported_user_name:
                reported_user_name = report.reported_user.email
                
            # Get reporter name
            reporter_name = f"{report.reporter.first_name} {report.reporter.last_name}".strip()
            if not reporter_name:
                reporter_name = report.reporter.email
            
            reports_data.append({
                'id': report.id,
                'date': report.created_at.strftime('%Y-%m-%d %H:%M'),
                'reportedUser': reported_user_name,
                'reportedBy': reporter_name,
                'reason': report.reason.name if hasattr(report.reason, 'name') else str(report.reason),
                'description': report.description or '',
                'status': report.status.name if hasattr(report.status, 'name') else str(report.status),
                'reportedUserId': report.reported_user.id,
                'reporterId': report.reporter.id,
            })
        
        response = JsonResponse({'reports': reports_data})
        response['Access-Control-Allow-Origin'] = '*'
        response['Access-Control-Allow-Methods'] = 'GET'
        response['Access-Control-Allow-Headers'] = 'Content-Type'
        return response
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@staff_member_required
@require_http_methods(["GET"])
def admin_report_reasons_list(request):
    """API endpoint to get all possible report reasons from lookup table"""
    try:
        from .models.admin import ReportReason

        reasons = ReportReason.objects.all().order_by("reason")
        data = [
            {
                "id": reason.id,
                "reason": reason.reason,
            }
            for reason in reasons
        ]

        response = JsonResponse({"report_reasons": data})
        response["Access-Control-Allow-Origin"] = "*"
        response["Access-Control-Allow-Methods"] = "GET"
        response["Access-Control-Allow-Headers"] = "Content-Type"
        return response

    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)
