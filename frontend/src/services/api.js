import axios from 'axios';

// Set up base API endpoint dynamically
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Auto-inject JWT token from localStorage if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tvk_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (err) => {
  return Promise.reject(err);
});

export default api;
