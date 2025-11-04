 // lib/api.js
import axios from "axios";
import { getToken, setToken, removeToken } from "./auth";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  `${window.location.origin}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,            
  withCredentials: true,
});

api.defaults.xsrfCookieName = "csrftoken";
api.defaults.xsrfHeaderName = "X-CSRFToken";

// Attach access token for authentication
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;
let queue = [];

function subscribe(cb) {
  queue.push(cb);
}

function publish(newAccess) {
  queue.forEach((cb) => cb(newAccess));
  queue = [];
}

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

// When we get a 401, try and refresh using the cookie
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error?.config;
    const resp = error?.response;

    // Skip if not 401 or already retried or on an auth route
    if (!resp || resp.status !== 401 || original?._retry || isAuthRoute(original?.url)) {
      return Promise.reject(error);
    }

    if (!getToken()) return Promise.reject(error);

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        subscribe((newAccess) => {
          if (!newAccess) return reject(error);
          original.headers.Authorization = `Bearer ${newAccess}`;
          original._retry = true;
          resolve(api(original));
        });
      });
    }

    isRefreshing = true;
    original._retry = true;

    try {
      const { data } = await api.post("/auth/jwt/refresh/", {}); // backend reads cookie
      const newAccess = data?.access;
      if (!newAccess) throw new Error("No access token returned");

      setToken(newAccess);
      api.defaults.headers.Authorization = `Bearer ${newAccess}`;
      publish(newAccess);

      original.headers.Authorization = `Bearer ${newAccess}`;
      return api(original);
    } catch (refreshErr) {
      console.error("Refresh failed, logging out");
      removeToken();
      publish(null);
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
      return Promise.reject(refreshErr);
    } finally {
      isRefreshing = false;
    }
  }
);

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    const redirectOnError = err?.config?.meta?.redirectOnError ?? true;

    if (!redirectOnError) return Promise.reject(err);

    if (status >= 500) {
      window.location.assign("/server-error");
    } else if (status === 404) {
      window.location.assign("/not-found");
    }
    return Promise.reject(err);
  }
);

export default api;