import { API_BASE_URL } from './api';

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

  async setUserStatus(userId, moderatorId, status, reason) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/users/set_status/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          moderator_id: moderatorId,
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

  async updateReportStatus(reportId, caseStatus) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/reports/update_status/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_id: reportId, case_status: caseStatus }),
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