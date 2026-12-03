import { Link } from 'react-router-dom';
import { LogOut, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function UserProfile({ onNavigate }) {
  const { user, logout } = useAuth();
  if (!user) return null;
  return (
    <div className="flex items-center gap-3 border-t border-line px-4 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink font-display text-base text-bg" aria-hidden="true">
        {user.name.trim()[0]?.toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{user.name}</p>
        <p className="truncate text-xs text-muted">{user.email}</p>
      </div>
      <ThemeToggle compact />
      <Link to="/app/settings" onClick={onNavigate} className="icon-btn" aria-label="Settings"><Settings size={18} /></Link>
      <button onClick={logout} className="icon-btn" aria-label="Log out"><LogOut size={18} /></button>
    </div>
  );
}
