import api from './api';
import { setToken, removeToken, getToken} from './auth';

// payload must include: email, password, re_password, first_name, last_name, dob, phone
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api/",
  withCredentials: true,
});

// Token handling
api.interceptors.request.use(async (config) => {
  let token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response &&
      error.response.status === 401 &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      const refresh = localStorage.getItem("refreshToken");
      if (refresh) {
        try {
          const { data } = await axios.post(
            "http://127.0.0.1:8000/api/auth/jwt/refresh/",
            { refresh }
          );
          localStorage.setItem("accessToken", data.access);
          api.defaults.headers.Authorization = `Bearer ${data.access}`;
          return api(originalRequest);
        } catch (refreshError) {
          console.error("🔒 Refresh token invalid, logging out");
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          window.location.href = "/login";
        }
      }
    }

    return Promise.reject(error);
  }
);


// AUTH FUNCTIONS

// Register new user
export function register(payload) {
  return api.post("auth/users/", payload);
}

// Activate registered account
export function activate(uid, token) {
  return api.post("auth/users/activation/", { uid, token });
}

// Login and save tokens
export async function login(email, password) {
  const response = await api.post("auth/jwt/create/", { email, password });
  localStorage.setItem("accessToken", response.data.access);
  localStorage.setItem("refreshToken", response.data.refresh);
  return response;
}

// Logout and remove tokens
export async function logout() {
  try {
    await api.post("auth/jwt/logout/", {});
  } finally {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  }
}

// PROFILE FUNCTIONS 

// Get user profile (requires token)
export async function me() {
  return api.get("me/");
}

export function requestPasswordReset(email) {
    return api.post('/auth/users/reset_password/', {email})
}

export function confirmResetPassword(uid, token, new_password) {
    return api.post('/auth/users/reset_password_confirm/', {
        uid,
        token,
        new_password,
        re_new_password: new_password
    });
}
export async function bootAuth() {
    if (getToken()) return true;
    try {
      const { data } = await api.post("/auth/jwt/refresh/", {});
      if (data?.access) setToken(data.access);
      return true;
    } catch {
      removeToken();
      return false;
    }
  }