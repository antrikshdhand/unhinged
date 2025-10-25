 // lib/api.js
import axios from "axios";
import { getToken, setToken, removeToken } from "./auth";

export const API_BASE_URL = "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api/",
  withCredentials: true,
});

// CSRF (DRF default names)
api.defaults.xsrfCookieName = "csrftoken";
api.defaults.xsrfHeaderName = "X-CSRFToken";

//Boot token from localStorage into memory so first request is authenticated
const bootAccess = localStorage.getItem("accessToken");
if (bootAccess) setToken(bootAccess);


api.interceptors.request.use((config) => {
  let token = getToken() || localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;
let queue = [];

function subscribe(cb) { queue.push(cb); }
function publish(newToken) {
  queue.forEach((cb) => cb(newToken));
  queue = [];
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    const refresh = localStorage.getItem("refreshToken");
    if (!refresh) {
      removeToken();
      localStorage.removeItem("accessToken");
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve) => {
        subscribe((newToken) => {
          if (newToken) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            resolve(api(originalRequest));
          }
        });
      });
    }

    try {
      isRefreshing = true;
      originalRequest._retry = true;

      const { data } = await axios.post(
        "http://127.0.0.1:8000/api/auth/jwt/refresh/",
        { refresh }
      );

      const newAccess = data.access;
      if (!newAccess) throw new Error("No 'access' in refresh response");

      setToken(newAccess);
      localStorage.setItem("accessToken", newAccess);
      api.defaults.headers.Authorization = `Bearer ${newAccess}`;
      publish(newAccess);
      return api(originalRequest);
    } catch (e) {
      publish(null);
      removeToken();
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      return Promise.reject(e);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;