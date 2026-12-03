import { useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { ConversationsProvider } from '../context/ConversationsContext.jsx';
import Sidebar from './Sidebar.jsx';
import MiraqLogo from './MiraqLogo.jsx';

export default function AppShell() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  if (loading) return <div className="flex h-screen items-center justify-center text-sm text-muted">Loading…</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;

  return (
    <ConversationsProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar open={open} onClose={() => setOpen(false)} />
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-4 lg:hidden">
            <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
            <MiraqLogo size={22} />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto"><Outlet /></div>
        </main>
      </div>
    </ConversationsProvider>
  );
}
