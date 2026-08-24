import axios from 'axios';

// In production, set VITE_API_URL to the deployed backend URL (e.g. Render service URL + /api).
// Locally it falls back to the Express dev server.
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('foodlink_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('foodlink_token');
      localStorage.removeItem('foodlink_user');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const getErrorMessage = (err) =>
  err?.response?.data?.message || 'Something went wrong. Please try again.';

export const getFieldErrors = (err) => err?.response?.data?.details || null;

export default api;
