 // lib/api.js
import axios from "axios";
import { getToken, setToken, removeToken } from "./auth";

export const API_BASE_URL = "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api/",
  withCredentials: true,
});

// Add interceptors here if needed
api.defaults.xsrfCookieName = 'csrftoken';
api.defaults.xsrfHeaderName = 'X-CSRFToken'
// attach access
api.interceptors.request.use((config) => {
  const t = getToken();
  if (t) config.headers.Authorization = 'Bearer ' + t;
  return config;
});

let isRefreshing = false;
let waiters = [];
const subscribe = (cb) => waiters.push(cb);
const publish = (token) => { waiters.forEach(cb => cb(token)); waiters = []; };

const AUTH_BLOCKLIST = [
  '/auth/jwt/create/',
  '/auth/jwt/refresh/',
  '/auth/users/',
  '/auth/users/activation/',
  '/auth/users/resend_activation/',
  '/auth/users/reset_password/',
  '/auth/users/reset_password_confirm/',
];
const isAuthRoute = (url) => AUTH_BLOCKLIST.some(p => url?.includes(p));

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const config = error?.config;
    const resp = error?.response;

    // ignore non-401s, already retried, or auth routes
    if (!resp || resp.status !== 401 || config?._retry || isAuthRoute(config?.url)) {
      return Promise.reject(error);
    }

    // only refresh if we HAD an access token (i.e., session existed)
    if (!getToken()) {
      return Promise.reject(error);
    }

    // queue behind an in-flight refresh
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        subscribe((newAccess) => {
          if (!newAccess) return reject(error);
          config.headers.Authorization = 'Bearer ' + newAccess;
          config._retry = true;
          resolve(api(config));
        });
      });
    }

    // start refresh
    config._retry = true;
    isRefreshing = true;

    try {
      const r = await api.post('/auth/jwt/refresh/', {}); // cookie-based
      const newAccess = r?.data?.access;
      if (!newAccess) throw new Error('No access token in refresh response');

      setToken(newAccess);
      localStorage.setItem("accessToken", newAccess);
      api.defaults.headers.Authorization = `Bearer ${newAccess}`;
      publish(newAccess);

      config.headers.Authorization = 'Bearer ' + newAccess;
      return api(config);
    } catch (e) {
      isRefreshing = false;
      publish(null);
      removeToken();
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      return Promise.reject(e);
    }
  }
);
// const API_BASE_URL = 'http://127.0.0.1:8000/api';

export const adminApi = {
  async getUsers() {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/users/`, {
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
      const response = await fetch(`${API_BASE_URL}/admin/users/deactivate/`, {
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
      const response = await fetch(`${API_BASE_URL}/admin/reports/`, {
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