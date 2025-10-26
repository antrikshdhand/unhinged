import pytest
from django.contrib.auth import get_user_model
from app.models.admin import ModerationLog

User = get_user_model()

@pytest.mark.django_db
class TestAdminWorkflow:
    """Integration tests for complete admin workflows"""
    
    def test_complete_user_management_workflow(self, api_client, admin_user):
        """Test complete user management workflow from creation to deactivation"""
        
        # Step 1: Admin logs in
        login_response = api_client.post("/api/auth/jwt/create/", {
            "email": admin_user.email, 
            "password": "AdminPass123!"
        }, format="json")
        assert login_response.status_code == 200
        access = login_response.json()["access"]
        auth_headers = {"HTTP_AUTHORIZATION": f"Bearer {access}"}
        
        # Step 2: Create a new user (simulating registration)
        new_user = User.objects.create_user(
            email="workflow@example.com",
            password="UserPass123!",
            first_name="Workflow",
            last_name="Test"
        )
        
        # Step 3: Admin retrieves user list
        users_response = api_client.get("/api/admin/users/", **auth_headers)
        assert users_response.status_code == 200
        users_data = users_response.json()["users"]
        
        # Verify new user is in the list
        user_emails = [user["email"] for user in users_data]
        assert "workflow@example.com" in user_emails
        
        # Step 4: Admin deactivates the user
        deactivate_payload = {
            "user_id": new_user.id,
            "moderator_id": admin_user.id,
            "reason": "Integration test deactivation"
        }
        
        deactivate_response = api_client.post(
            "/api/admin/users/deactivate/", 
            deactivate_payload, 
            format="json", 
            **auth_headers
        )
        assert deactivate_response.status_code == 200
        
        # Step 5: Verify user is deactivated
        new_user.refresh_from_db()
        assert new_user.is_active is False
        
        # Step 6: Verify moderation log exists
        log_exists = ModerationLog.objects.filter(
            user_id=new_user.id,
            moderator_id=admin_user.id,
            action="user_deactivated"
        ).exists()
        assert log_exists is True
        
        # Step 7: Verify user appears as inactive in user list
        users_response = api_client.get("/api/admin/users/", **auth_headers)
        users_data = users_response.json()["users"]
        
        workflow_user = next(
            user for user in users_data 
            if user["email"] == "workflow@example.com"
        )
        assert workflow_user["status"] == "Inactive"