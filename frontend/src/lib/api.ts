import axios from 'axios';

// Resolve API base URL.
// Production / Emergent platform → REACT_APP_BACKEND_URL is injected automatically.
// We always append /api ourselves because the backend mounts all routes under /api.
const RAW_BASE =
  // @ts-ignore - injected at build time
  import.meta.env.REACT_APP_BACKEND_URL ||
  // @ts-ignore
  import.meta.env.VITE_API_URL ||
  '';

// Strip a trailing /api if user already included it, then re-append a single /api
const BASE_NO_API = String(RAW_BASE).replace(/\/+$/, '').replace(/\/api$/, '');
const API_BASE_URL = `${BASE_NO_API}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
