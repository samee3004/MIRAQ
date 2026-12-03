
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Plus, Compass, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import MiraqLogo from './MiraqLogo.jsx';
import ConversationList from './ConversationList.jsx';
import UserProfile from './UserProfile.jsx';
import { useConversations } from '../context/ConversationsContext.jsx';

function Panel({ onClose }) {
  const navigate = useNavigate();
  const { create } = useConversations();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const go = () => onClose?.();

  const newConversation = async () => {
    if (creating) return;

    setCreating(true);
    setError('');

    try {
      const conversation = await create('general');
      navigate(`/app/c/${conversation.id}`);
      go();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Could not create conversation.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex h-full w-72 flex-col border-r border-line bg-surface">
      <div className="flex items-center justify-between px-5 pb-4 pt-5">
        <Link to="/" aria-label="MIRAQ home"><MiraqLogo /></Link>
        {onClose && (
          <button className="icon-btn lg:hidden" onClick={onClose} aria-label="Close menu">
            <X size={18} />
          </button>
        )}
      </div>

      <div className="space-y-1 px-3 pb-4">
        <button
          type="button"
          onClick={newConversation}
          disabled={creating}
          className="btn btn-primary w-full justify-start !rounded-xl disabled:opacity-50"
        >
          <Plus size={16} />
          {creating ? 'Creating...' : 'New conversation'}
        </button>

        {error && (
          <p className="px-2 py-1 text-xs text-red-500">{error}</p>
        )}

        <NavLink
          to="/app/explore"
          onClick={go}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition-colors ${
              isActive
                ? 'bg-violet/10 font-medium'
                : 'text-muted hover:bg-ink/5 hover:text-ink'
            }`
          }
        >
          <Compass size={16} /> Explore
        </NavLink>
      </div>

      <ConversationList onNavigate={go} />
      <UserProfile onNavigate={go} />
    </div>
  );
}

export default function Sidebar({ open, onClose }) {
  return (
    <>
      <aside className="hidden h-screen shrink-0 lg:block">
        <Panel />
      </aside>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-ink/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.aside
              className="absolute inset-y-0 left-0"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.22 }}
              role="dialog"
              aria-modal="true"
              aria-label="Navigation"
            >
              <Panel onClose={onClose} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
