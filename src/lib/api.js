import axios from 'axios';

export const API_BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'miraq-token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const api = axios.create({ baseURL: API_BASE, timeout: 20000 });

api.interceptors.request.use((cfg) => {
  const t = tokenStore.get();
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const onAuthRoute = /\/auth\/(login|signup|forgot|reset)/.test(err.config?.url || '');
    if (err.response?.status === 401 && !onAuthRoute) {
      tokenStore.clear();
      window.dispatchEvent(new Event('miraq:unauthorized'));
    }
    return Promise.reject(err);
  }
);

/** Turn any axios/fetch failure into a readable string. */
export function errorMessage(err, fallback = 'Something went wrong. Try again.') {
  if (err?.response?.data?.error) return err.response.data.error;
  if (err?.code === 'ECONNABORTED') return 'The request timed out. Try again.';
  if (err?.message === 'Network Error') return 'Cannot reach the server. Check your connection.';
  return err?.message || fallback;
}
