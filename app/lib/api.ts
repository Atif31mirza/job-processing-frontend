const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export const API = {
  auth: {
    login: `${API_BASE}/api/v1/auth/login`,
    signup: `${API_BASE}/api/v1/auth/signup`,
    forgotPassword: `${API_BASE}/api/v1/auth/forgot-password`,
    verifyOtp: `${API_BASE}/api/v1/auth/verify-otp`,
    resetPassword: `${API_BASE}/api/v1/auth/reset-password`,
    me: `${API_BASE}/api/v1/auth/me`,
  },
  jobs: {
    list: (page = 1, limit = 20) =>
      `${API_BASE}/api/v1/jobs?page=${page}&limit=${limit}`,
    get: (id: string) => `${API_BASE}/api/v1/jobs/${id}`,
    items: (id: string, status?: string, page = 1, limit = 50) => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (status) params.set("status", status);
      return `${API_BASE}/api/v1/jobs/${id}/items?${params}`;
    },
    upload: `${API_BASE}/api/v1/jobs`,
    replay: (id: string) => `${API_BASE}/api/v1/jobs/${id}/replay`,
  },
  deadLetters: {
    list: `${API_BASE}/api/v1/dead-letters`,
    retry: (id: string) => `${API_BASE}/api/v1/dead-letters/${id}/retry`,
  },
  socketUrl: API_BASE,
};
