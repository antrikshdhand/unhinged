// Axios instance and interceptors setup
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

// Add interceptors here if needed

const API_BASE_URL = 'http://localhost:8000';

export const adminApi = {
  async getUsers() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/users/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const responseText = await response.text();
      console.log('Users response:', responseText);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}, response: ${responseText}`);
      }
      
      return JSON.parse(responseText);
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  async deactivateUser(userId, moderatorId, reason) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/users/deactivate/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          moderator_id: moderatorId,
          reason: reason
        }),
      });

      const responseText = await response.text();
      console.log('Deactivate response:', responseText);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}, response: ${responseText}`);
      }

      return JSON.parse(responseText);
    } catch (error) {
      console.error('Deactivate API Error:', error);
      throw error;
    }
  },

  async getReports() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/reports/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const responseText = await response.text();
      console.log('Reports response:', responseText);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}, response: ${responseText}`);
      }
      
      return JSON.parse(responseText);
    } catch (error) {
      console.error('Reports API Error:', error);
      throw error;
    }
  },
};

export default api;
