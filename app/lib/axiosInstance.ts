import axios, { AxiosInstance } from "axios";
import { useAuthStore } from "./store";

export const APIURL: string = process.env.NEXT_PUBLIC_API_URL || '';
export const baseURL: string = `${APIURL}/api/`;

export const axiosInstance: AxiosInstance = axios.create({
  baseURL,
});

// Attach Bearer token from zustand store
axiosInstance.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401 from a protected route → clear auth and redirect to login
axiosInstance.interceptors.response.use(
  (res) => res,
  async (err) => {
    const url: string = err.config?.url || '';
    // Auth routes return 401 for wrong credentials — don't auto-logout on those
    const isAuthRoute = url.includes('auth/');

    if (err.response?.status === 401 && !isAuthRoute && typeof window !== 'undefined') {
      await useAuthStore.getState().logout();
      window.location.href = '/auth/login';
    }
    return Promise.reject(err);
  }
);
