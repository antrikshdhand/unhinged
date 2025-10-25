import { API_BASE_URL } from './api';

const getAccessToken = () => {
  return localStorage.getItem('access_token');
};

const getAuthHeaders = () => {
  const token = getAccessToken();
  const headers = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
};

export const adminApi = {
  async getUsers() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/users/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      const responseText = await response.text();
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}, response: ${responseText}`);
      }
      
      return JSON.parse(responseText);
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  async setUserStatus(userId, status, reason) {
    // Note: moderatorId is no longer needed - it's extracted from the JWT token
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/users/status/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          user_id: userId,
          status,
          reason
        }),
      });
      
      const responseText = await response.text();
      console.log('Set user status response:', responseText);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}, response: ${responseText}`);
      }
      
      return JSON.parse(responseText);
    } catch (error) {
      console.error('SetUserStatus API Error:', error);
      throw error;
    }
  },

  async getReports() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/reports/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      const responseText = await response.text();
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}, response: ${responseText}`);
      }
      
      return JSON.parse(responseText);
    } catch (error) {
      console.error('Reports API Error:', error);
      throw error;
    }
  },

  async updateReportStatus(reportId, caseStatus) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/reports/status/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ 
          report_id: reportId, 
          case_status: caseStatus 
        }),
      });
      
      const responseText = await response.text();
      console.log('Update report status response:', responseText);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}, response: ${responseText}`);
      }
      
      return JSON.parse(responseText);
    } catch (error) {
      console.error('UpdateReportStatus API Error:', error);
      throw error;
    }
  }
};