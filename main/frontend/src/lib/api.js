// Axios instance and interceptors setup
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

// Add interceptors here if needed

export default api;
