// Axios instance and interceptors setup
import axios from 'axios';
import {getToken, removeToken, setToken} from './auth';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  withCredentials: true,
});

export const API_BASE_URL = 'http://localhost:8000';

// Add interceptors here if needed
api.defaults.xsrfCookieName = 'csrftoken';
api.defaults.xsrfHeaderName = 'X-CSRFToken'

// Attaching autherisation header if have access token
api.interceptors.request.use(function(config) {
  const token = getToken();
  if (token) {
    config.headers.Authorization = 'Bearer ' + token;
  }
  return config;
})

let isRefreshing = false;
let pendingRequests = [];

function subscribe(callback) {
  pendingRequests.push(callback);
}

function publish(newToken) {
  for(let i = 0; i < pendingRequests.length; i++) {
    try {
      pendingRequests[i](newToken);
    } catch (e) {}
  }
  pendingRequests = []
}

// Response intercept to auto-refresh on 401
api.interceptors.response.use(
  function success(response) {
    return response;
  },
  function failure(error) {
    let config = error && error.config;
    let response = error && error.response;

    let isAuthRoute = config && config.url && config.url.indexOf('/auth/jwt') !== -1;
    if(!response || response.status !==401 || (config && config._retry) || isAuthRoute) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise(function (resolve, reject) {
        subscribe(function(token) {
          if (token) {
            config.headers.Authorization = 'Bearer ' +token;
            config._retry = true;
            resolve(api(config));
          } else {
            reject(error);
          }
        });
      });
    }

    config._retry = true;
    isRefreshing = true;

    return api.post('/auth/jwt/refresh/', {})
    .then(function(r) {
      let newAccess = r && r.data && r.data.access;
      if(!newAccess) {
        throw new Error('No access token in refresh response');
      }
      setToken(newAccess);
      isRefreshing = false;
      publish(newAccess);

      config.headers.Authorization = 'Bearer ' + newAccess;
      return api(config);
    })
    .catch(function(e) {
      isRefreshing = false;
      publish(null);
      removeToken();
      return Promise.reject(e);
    });
  }

);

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

  async deactivateUser(userId, moderatorId, reason) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/users/deactivate/`, {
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
};

export default api;
