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
      
      // Log the response for debugging
      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
      
      // Get the response text first to see what we're actually receiving
      const responseText = await response.text();
      console.log('Response text:', responseText);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}, response: ${responseText}`);
      }
      
      // Try to parse the JSON
      return JSON.parse(responseText);
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },
};

export default api;
