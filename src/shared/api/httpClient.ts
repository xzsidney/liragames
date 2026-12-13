import axios from 'axios';
import { API_BASE_URL } from '@/shared/lib/media';
import { useAuthStore } from '@/stores/authStore';

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

httpClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      const { token, logout } = useAuthStore.getState();
      if (token) {
        logout();
        if (
          typeof window !== 'undefined' &&
          !['/login', '/register'].includes(window.location.pathname)
        ) {
          window.location.assign('/login');
        }
      }
    }
    return Promise.reject(error);
  },
);

export default httpClient;
