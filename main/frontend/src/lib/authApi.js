import api from './api';
import { setToken, removeToken } from './auth';
import { API_BASE_URL } from './api';

// payload must include: email, password, re_password, first_name, last_name, dob, phone
export function register(payload) {
    return api.post('/auth/users/', payload);
}
  
export function activate(uid, token) {
    return api.post('/auth/users/activation/', { uid, token });
}

export async function login(email, password) {
  try {
    // Step 1: Login and get tokens
    const loginResponse = await fetch(`${API_BASE_URL}/api/auth/jwt/create/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
      credentials: 'include'
    });

    if (!loginResponse.ok) {
      throw new Error('Login failed');
    }

    const tokens = await loginResponse.json();
    
    // Step 2: Get user profile data using the access token
    const userResponse = await fetch(`${API_BASE_URL}/api/me/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    if (!userResponse.ok) {
      throw new Error('Failed to fetch user data');
    }

    const userData = await userResponse.json();
    console.log(userData);

    // Step 3: Store tokens in localStorage
    localStorage.setItem('access_token', tokens.access);
    localStorage.setItem('refresh_token', tokens.refresh);
    
    // Step 4: Return combined response with user data
    return {
      ...tokens,
      user: userData
    };
    
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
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