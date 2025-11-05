import api from './api';
import { setToken, removeToken} from './auth';

// Login and save tokens
export async function login(email, password) {
  const { data } = await api.post("auth/jwt/create/", { email, password });
  // Only "access" comes back (refresh is in cookie)
  setToken(data.access);
  return data;
}

// Logout and remove tokens
export async function logout() {
  await api.post("auth/jwt/logout/", {});
  removeToken();
}

// Check session (boot auth)
export async function bootAuth() {
  try {
    const { data } = await api.post("auth/jwt/refresh/", {});
    if (data?.access) {
      setToken(data.access);
      return true;
    }
  } catch (err) {
    removeToken();
    return false;
  }
}

// Register new user
export function register(payload) {
  return api.post("auth/users/", payload);
}

// Activate registered account
export function activate(uid, token, opts = {}) {
  if (opts.intentHeader) {
    return api.post(
      "auth/users/activation/",
      { uid, token }, 
      {
        headers: {
          "X-Activation-Intent": "1", 
        },
      }
    );
  } else {
    return api.post("auth/users/activation/", { uid, token });
  }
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