import pytest
from django.contrib.auth import get_user_model
from django.urls import reverse

User = get_user_model()

@pytest.mark.django_db
class TestAPIEndpoints:
    """Test API endpoint availability and responses"""
    
    def test_home_endpoint(self, api_client):
        """Test home page endpoint"""
        response = api_client.get("/")
        assert response.status_code == 200
    
    def test_admin_endpoints_exist(self, api_client):
        """Test that admin endpoints exist and respond"""
        endpoints = [
            "/api/admin/users/",
            "/api/admin/reports/",
        ]
        
        for endpoint in endpoints:
            response = api_client.get(endpoint)
            # Should not return 404 (endpoint exists)
            assert response.status_code != 404
    
    def test_cors_headers_present(self, api_client):
        """Test that CORS headers are present in API responses"""
        response = api_client.get("/api/admin/users/")
        
        # Check for CORS headers
        assert "Access-Control-Allow-Origin" in response
        assert response["Access-Control-Allow-Origin"] == "*"
    
    def test_api_returns_json(self, api_client):
        """Test that API endpoints return JSON"""
        response = api_client.get("/api/admin/users/")
        assert response["Content-Type"] == "application/json"
        
        # Should be valid JSON
        data = response.json()
        assert isinstance(data, dict)