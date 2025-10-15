from django.shortcuts import render
from django.contrib.admin.views.decorators import staff_member_required
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from .models.user import User

def home(request):
    return render(request, "app/home.html")

@csrf_exempt
# @staff_member_required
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