import axios from 'axios';

const api = axios.create({
  // The backend address comes from VITE_API_URL (set on the host, e.g. Netlify). Local default below.
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;