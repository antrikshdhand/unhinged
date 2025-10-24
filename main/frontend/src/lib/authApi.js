import api from './api';
import { setToken, removeToken, getToken} from './auth';

// payload must include: email, password, re_password, first_name, last_name, dob, phone
export function register(payload) {
    return api.post('/auth/users/', payload);
}
  
export function activate(uid, token) {
    return api.post('/auth/users/activation/', { uid, token });
}

export async function login(email, password) {
    const { data } = await api.post('/auth/jwt/create/', { email, password });
    setToken(data.access);
}
  
export async function logout() {
    try { await api.post('/auth/jwt/logout/', {}); }
    finally { removeToken(); }
}
  
export function me() {
    return api.get('/me/');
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