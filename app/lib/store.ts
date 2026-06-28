import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const AUTH_COOKIE = 'auth-token';
const OTP_COOKIE = 'otp-pending';

const setCookie = async (name: string, value: string) =>
  fetch('/api/set-cookie', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, value }),
  });

const deleteCookie = async (name: string) =>
  fetch('/api/delete-cookie', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });

export const setOtpCookie = () => setCookie(OTP_COOKIE, '1');
export const deleteOtpCookie = () => deleteCookie(OTP_COOKIE);

interface User {
  id: string;
  name: string;
  email: string;
  avatar_url?: string | null;
}
interface AuthState {
  user: User | null;
  token: string | null;
  userId: string | null;

  setAuth: (user: User, token: string) => Promise<void>;
  setUser: (user: User) => void;
  setUserId: (id: string) => void;
  logout: () => Promise<void>;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      userId: null,

      setAuth: async (user, token) => {
        set({ user, token });
        await setCookie(AUTH_COOKIE, token);
      },

      setUser: (user) => set({ user }),
      setUserId: (id) => set({ userId: id }),
      logout: async () => {
        set({ user: null, token: null, userId: null });
        await deleteCookie(AUTH_COOKIE);
        window.location.href = '/auth/login';
      },

      isAuthenticated: () => !!get().token,
    }),
    { name: 'auth' }
  )
);