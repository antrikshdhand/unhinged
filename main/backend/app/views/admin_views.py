from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from app.models.user import User 
from app.models.admin import ModerationLog, Admin, Report
from app.models.moderation_lookups import ModerationActions, CaseStatus
from app.permissions import IsAdmin

class AdminUsersListView(APIView):
    """API endpoint to get all users for admin dashboard"""
    permission_classes = [IsAdmin]
    
    def get(self, request):
        try:
            users = (
                User.objects
                .filter(is_staff=False, is_superuser=False)
                .order_by('-created_at')
            )
            users_data = []
            
            for user in users:
                # Combine first_name and last_name for display
                full_name = f"{user.first_name} {user.last_name}".strip()
                if not full_name:
                    full_name = user.email  # Fallback to email if no name
                
                users_data.append({
                    'id': str(user.id),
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
            
            return Response({'users': users_data}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class AdminSetUserStatusView(APIView):
    """API endpoint to set a user's active/inactive status and create a moderation log"""
    permission_classes = [IsAdmin]
    
    def post(self, request):
        try:
            data = request.data
            user_id = data.get('user_id')
            user_status = data.get('status')  # expected values: "Active" or "Inactive"
            reason = data.get('reason', '')

            if not user_id:
                return Response({'error': 'User ID is required'}, status=status.HTTP_400_BAD_REQUEST)
            if not user_status:
                return Response({'error': 'Status is required'}, status=status.HTTP_400_BAD_REQUEST)
            if not reason.strip():
                return Response({'error': 'Reason is required'}, status=status.HTTP_400_BAD_REQUEST)

            # Get the target user and the admin (from authenticated user)
            user = User.objects.get(id=user_id)
            moderator = Admin.objects.get(user=request.user)

            # Determine action name for logging
            action_name = 'reactivate' if user_status.lower() == 'active' else 'deactivate'
            action = ModerationActions.objects.get(action=action_name)

            # Update user status
            user.is_active = user_status.lower() == 'active'
            user.save()

            # Log moderation action
            moderation_log = ModerationLog.objects.create(
                user_id=user.id,
                moderator_id=moderator.id,
                action=action,
                reason=reason
            )

            message = f"User {user.email} has been set to {user_status}"
            return Response({
                'success': True,
                'message': message,
                'moderation_log_id': str(moderation_log.id)
            }, status=status.HTTP_200_OK)

        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        except Admin.DoesNotExist:
            return Response({'error': 'Admin profile not found'}, status=status.HTTP_404_NOT_FOUND)
        except ModerationActions.DoesNotExist:
            return Response({'error': 'Invalid moderation action'}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class AdminReportsListView(APIView):
    """API endpoint to get all reports for admin dashboard"""
    permission_classes = [IsAdmin]
    
    def get(self, request):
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
                    "reason": report.reason.reason,
                    "description": report.description or "",
                    "status": report.case_status.status,
                    "reportedUserId": str(report.reported.id),
                    "reporterId": str(report.reporter.id),
                    "createdAt": report.created_at.isoformat(),
                    "resolvedAt": report.resolved_at.isoformat() if report.resolved_at else ""
                })

            return Response({"reports": reports_data}, status=status.HTTP_200_OK)

        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class AdminUpdateReportStatusView(APIView):
    """API endpoint to update a report's case status and mark as resolved"""
    permission_classes = [IsAdmin]
    
    def post(self, request):
        try:
            data = request.data
            report_id = data.get("report_id")
            new_status = data.get("case_status")

            if not report_id or not new_status:
                return Response(
                    {"error": "report_id and case_status are required"}, 
                    status=status.HTTP_400_BAD_REQUEST
                )

            report = Report.objects.get(id=report_id)
            case_status_obj = CaseStatus.objects.get(status=new_status)

            report.case_status = case_status_obj
            report.resolved_at = timezone.now()
            report.save()

            return Response({
                "success": True,
                "message": f"Report {report_id} updated to {new_status}",
                "report_id": str(report.id),
                "new_status": case_status_obj.status
            }, status=status.HTTP_200_OK)

        except Report.DoesNotExist:
            return Response({"error": "Report not found"}, status=status.HTTP_404_NOT_FOUND)
        except CaseStatus.DoesNotExist:
            return Response({"error": "Invalid case status"}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)