import { useMemo, useRef, useState, useEffect } from 'react';
import { NavLink, useMatch, useNavigate } from 'react-router-dom';
import { Pencil, Trash2, Check, X, Search } from 'lucide-react';
import { useConversations } from '../context/ConversationsContext.jsx';
import { errorMessage } from '../lib/api.js';

const DAY = 86400000;
function bucket(date) {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const diff = start - new Date(date);
  if (diff <= 0) return 'Today';
  if (diff <= DAY) return 'Yesterday';
  if (diff <= 7 * DAY) return 'Previous 7 days';
  return 'Earlier';
}

function Row({ c, active, onNavigate }) {
  const { rename, remove } = useConversations();
  const navigate = useNavigate();
  const [mode, setMode] = useState(null); // 'rename' | 'delete'
  const [title, setTitle] = useState(c.title);
  const [err, setErr] = useState('');
  const input = useRef(null);

  useEffect(() => { if (mode === 'rename') input.current?.select(); }, [mode]);

  const saveRename = async () => {
    const t = title.trim();
    if (!t || t === c.title) { setMode(null); setTitle(c.title); return; }
    try { await rename(c.id, t); setMode(null); setErr(''); } catch (e) { setErr(errorMessage(e)); }
  };
  const confirmDelete = async () => {
    try { await remove(c.id); if (active) navigate('/app'); } catch (e) { setErr(errorMessage(e)); setMode(null); }
  };

  if (mode === 'rename') {
    return (
      <li className="px-2 py-1">
        <input
          ref={input}
          value={title}
          maxLength={120}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') saveRename(); if (e.key === 'Escape') { setMode(null); setTitle(c.title); } }}
          onBlur={saveRename}
          aria-label="Conversation title"
          className="field !rounded-lg !py-1.5"
        />
        {err && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{err}</p>}
      </li>
    );
  }

  return (
    <li className="group relative">
      <NavLink
        to={`/app/c/${c.id}`}
        onClick={onNavigate}
        className={`block truncate rounded-lg px-3 py-2 pr-16 text-sm transition-colors ${active ? 'bg-violet/10 font-medium text-ink' : 'text-muted hover:bg-ink/5 hover:text-ink'}`}
      >
        {c.title}
      </NavLink>
      <div className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center opacity-100 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        {mode === 'delete' ? (
          <>
            <button className="icon-btn !h-7 !w-7 text-red-600" onClick={confirmDelete} aria-label="Confirm delete"><Check size={15} /></button>
            <button className="icon-btn !h-7 !w-7" onClick={() => setMode(null)} aria-label="Cancel delete"><X size={15} /></button>
          </>
        ) : (
          <>
            <button className="icon-btn !h-7 !w-7" onClick={() => setMode('rename')} aria-label={`Rename ${c.title}`}><Pencil size={14} /></button>
            <button className="icon-btn !h-7 !w-7" onClick={() => setMode('delete')} aria-label={`Delete ${c.title}`}><Trash2 size={14} /></button>
          </>
        )}
      </div>
      {mode === 'delete' && <p className="px-3 pb-1 text-xs text-red-600 dark:text-red-400">Delete this conversation?</p>}
    </li>
  );
}

export default function ConversationList({ onNavigate }) {
  const { items, loading, error, refresh } = useConversations();
  const match = useMatch('/app/c/:id');
  const [q, setQ] = useState('');

  const groups = useMemo(() => {
    const filtered = items.filter((c) => c.title.toLowerCase().includes(q.trim().toLowerCase()));
    const map = new Map();
    for (const c of filtered) {
      const k = bucket(c.updatedAt);
      map.set(k, [...(map.get(k) || []), c]);
    }
    return [...map.entries()];
  }, [items, q]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="relative px-3 pb-2">
        <Search size={15} className="pointer-events-none absolute left-6 top-1/2 -translate-y-[60%] text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search conversations" aria-label="Search conversations" className="field !rounded-full !py-2 !pl-9 text-xs" />
      </div>
      <nav className="min-h-0 flex-1 overflow-y-auto px-2 pb-3" aria-label="Conversations">
        {loading && <p className="px-3 py-2 text-sm text-muted">Loading…</p>}
        {error && (
          <p className="px-3 py-2 text-sm text-red-600 dark:text-red-400">
            {error} <button className="underline" onClick={refresh}>Retry</button>
          </p>
        )}
        {!loading && !error && items.length === 0 && (
          <p className="px-3 py-4 text-sm leading-6 text-muted">No conversations yet. Your chats will be saved here.</p>
        )}
        {!loading && items.length > 0 && groups.length === 0 && <p className="px-3 py-2 text-sm text-muted">No matches.</p>}
        {groups.map(([label, list]) => (
          <section key={label} className="mb-3">
            <h3 className="px-3 pb-1 pt-2 text-xs text-muted">{label}</h3>
            <ul>{list.map((c) => <Row key={c.id} c={c} active={match?.params.id === c.id} onNavigate={onNavigate} />)}</ul>
          </section>
        ))}
      </nav>
    </div>
  );
}
