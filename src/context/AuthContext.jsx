import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { api, tokenStore } from '../lib/api.js';
import { useTheme } from './ThemeContext.jsx';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));
  const { setTheme } = useTheme();

  const adopt = useCallback((u) => {
    setUser(u);
    if (u?.preferences?.theme) setTheme(u.preferences.theme);
  }, [setTheme]);

  useEffect(() => {
    if (!tokenStore.get()) return;
    api.get('/auth/me').then((r) => adopt(r.data.user)).catch(() => tokenStore.clear()).finally(() => setLoading(false));
  }, [adopt]);

  useEffect(() => {
    const on = () => setUser(null);
    window.addEventListener('miraq:unauthorized', on);
    return () => window.removeEventListener('miraq:unauthorized', on);
  }, []);

  const startSession = useCallback(({ token, user: u }) => { tokenStore.set(token); adopt(u); }, [adopt]);

  const value = useMemo(() => ({
    user,
    loading,
    login: async (body) => startSession((await api.post('/auth/login', body)).data),
    signup: async (body) => startSession((await api.post('/auth/signup', body)).data),
    resetPassword: async (body) => startSession((await api.post('/auth/reset', body)).data),
    changePassword: async (body) => startSession((await api.post('/auth/change-password', body)).data),
    updateProfile: async (body) => { const r = await api.patch('/auth/me', body); setUser(r.data.user); return r.data.user; },
    deleteAccount: async (password) => { await api.delete('/auth/me', { data: { password } }); tokenStore.clear(); setUser(null); },
    logout: () => { tokenStore.clear(); setUser(null); },
  }), [user, loading, startSession]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
