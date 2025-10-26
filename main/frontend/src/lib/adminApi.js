// lib/adminApi.js
import api, { API_BASE_URL } from "./api";

export const adminApi = {
  async getUsers() {
    const { data } = await api.get("admin/users/");
    return data;
  },

  async setUserStatus(userId, status, reason) {
    const { data } = await api.post("admin/users/status/", {
      user_id: userId,
      status,
      reason,
    });
    return data;
  },

  async getReports() {
    const { data } = await api.get("admin/reports/");
    return data;
  },

  async updateReportStatus(reportId, caseStatus) {
    const { data } = await api.post("admin/reports/status/", {
      report_id: reportId,
      case_status: caseStatus,
    });
    return data;
  },
};
