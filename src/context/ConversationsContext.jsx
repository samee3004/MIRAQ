import { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from './AuthContext.jsx';

const Ctx = createContext(null);

export function ConversationsProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      setError('');
      const r = await api.get('/conversations');
      setItems(r.data.conversations);
    } catch {
      setError('Could not load your conversations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { if (user) refresh(); }, [user, refresh]);

  // Insert or update one conversation and keep the list sorted by recency.
  const upsert = useCallback((c) => {
    setItems((prev) => [c, ...prev.filter((x) => x.id !== c.id)].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
  }, []);

  const create = useCallback(async (assistant) => {
    const r = await api.post('/conversations', { assistant });
    upsert(r.data.conversation);
    return r.data.conversation;
  }, [upsert]);

  const rename = useCallback(async (id, title) => {
    const r = await api.patch(`/conversations/${id}`, { title });
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, title: r.data.conversation.title } : x)));
  }, []);

  const remove = useCallback(async (id) => {
    await api.delete(`/conversations/${id}`);
    setItems((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const value = useMemo(() => ({ items, loading, error, refresh, upsert, create, rename, remove }), [items, loading, error, refresh, upsert, create, rename, remove]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useConversations = () => useContext(Ctx);
