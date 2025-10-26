from rest_framework import permissions
from app.models.admin import Admin

class IsAdmin(permissions.BasePermission):
    """
    Custom permission to only allow admins to access the view.
    """
    message = "Admin access required"
    
    def has_permission(self, request, view):
        # Check if user is authenticated
        if not request.user or not request.user.is_authenticated:
            return False
        
        # Check if user has an admin profile
        try:
            Admin.objects.get(user=request.user)
            return True
        except Admin.DoesNotExist:
            return False