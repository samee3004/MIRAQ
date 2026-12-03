import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useMatch, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowDown } from 'lucide-react';
import { api, errorMessage } from '../lib/api.js';
import { streamMessage } from '../lib/stream.js';
import { getAssistant } from '../lib/assistants.js';
import { useConversations } from '../context/ConversationsContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import MessageBubble from './MessageBubble.jsx';
import MessageComposer from './MessageComposer.jsx';
import WelcomeScreen from './WelcomeScreen.jsx';

const TMP_USER = 'tmp-user';
const TMP_AI = 'tmp-ai';

export default function ChatWorkspace() {
  const id = useMatch('/app/c/:id')?.params.id;
  const fresh = useLocation().state?.fresh; // changes each time "New conversation" is clicked
  const [search] = useSearchParams();
  const assistantParam = search.get('assistant') || 'general';
  const promptParam = search.get('q') || '';
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, create, upsert } = useConversations();

  const [messages, setMessages] = useState([]);
  const [assistant, setAssistant] = useState(assistantParam);
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [draft, setDraft] = useState({ text: promptParam, key: 0 });
  const [showJump, setShowJump] = useState(false);

  const abortRef = useRef(null);
  const skipLoad = useRef(null);
  const scrollRef = useRef(null);
  const stick = useRef(true);

  const load = useCallback(async (convId) => {
    const r = await api.get(`/conversations/${convId}`);
    setMessages(r.data.messages);
    setAssistant(r.data.conversation.assistant);
    upsert(r.data.conversation);
  }, [upsert]);

  // Load the conversation (or reset to a blank chat) whenever the route changes.
  useEffect(() => {
    if (id && skipLoad.current === id) { skipLoad.current = null; return; } // just created, already local
    abortRef.current?.abort();
    setBanner('');
    setStreaming(false);
    if (!id) {
      setMessages([]);
      setAssistant(assistantParam);
      setDraft((d) => ({ text: promptParam, key: d.key + 1 }));
      return;
    }
    let cancelled = false;
    setLoading(true);
    load(id)
      .catch((e) => {
        if (!cancelled) {
          setMessages([]);
          setBanner(e.response?.status === 404 ? 'That conversation no longer exists.' : errorMessage(e));
        }
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id, assistantParam, promptParam, fresh, load]);

  useEffect(() => () => abortRef.current?.abort(), []);

  // Auto-scroll while the reader hasn't scrolled away.
  useEffect(() => {
    const el = scrollRef.current;
    if (el && stick.current) el.scrollTo({ top: el.scrollHeight });
  }, [messages, loading]);

  const onScroll = () => {
    const el = scrollRef.current;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 90;
    stick.current = near;
    setShowJump(!near);
  };
  const jump = () => {
    stick.current = true;
    setShowJump(false);
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  };

  const run = useCallback(async ({ content, regenerate = false }) => {
    setBanner('');
    let convId = id;
    if (!convId) {
      try {
        const c = await create(assistant);
        convId = c.id;
        skipLoad.current = c.id;
        navigate(`/app/c/${c.id}`);
      } catch (e) {
        setBanner(errorMessage(e));
        setDraft((d) => ({ text: content, key: d.key + 1 }));
        return;
      }
    }

    const now = new Date().toISOString();
    setMessages((prev) => [
      ...prev,
      ...(regenerate ? [] : [{ id: TMP_USER, role: 'user', content, createdAt: now }]),
      { id: TMP_AI, role: 'assistant', content: '', createdAt: now },
    ]);
    stick.current = true;

    const ac = new AbortController();
    abortRef.current = ac;
    setStreaming(true);
    let gotMeta = false;
    let failed = false;
    let failMsg = '';

    await streamMessage({
      conversationId: convId, content, regenerate, signal: ac.signal,
      onMeta: ({ userMessage, conversation }) => {
        gotMeta = true;
        if (userMessage) setMessages((p) => p.map((m) => (m.id === TMP_USER ? userMessage : m)));
        upsert(conversation);
      },
      onDelta: (t) => setMessages((p) => p.map((m) => (m.id === TMP_AI ? { ...m, content: m.content + t } : m))),
      onDone: ({ message, conversation }) => {
        setMessages((p) => (message ? p.map((m) => (m.id === TMP_AI ? message : m)) : p.filter((m) => m.id !== TMP_AI)));
        upsert(conversation);
      },
      onError: (msg, extra) => {
        failed = true;
        failMsg = msg;
        if (!gotMeta) return; // nothing saved yet: handled below
        setMessages((p) => p.map((m) => (m.id === TMP_AI ? { ...(extra?.message || m), error: msg } : m)));
      },
    });

    if (failed && !gotMeta) {
      // Nothing was saved server-side: show the reason and restore the draft.
      try { await load(convId); } catch { setMessages((p) => p.filter((m) => m.id !== TMP_AI && m.id !== TMP_USER)); }
      if (!regenerate) setDraft((d) => ({ text: content, key: d.key + 1 }));
      setBanner(failMsg || 'Your message was not sent. Try again.');
    }
    if (ac.signal.aborted) {
      setMessages((p) => p.flatMap((m) => (m.id === TMP_AI ? (m.content ? [{ ...m, status: 'stopped' }] : []) : [m])));
    }
    setStreaming(false);
  }, [id, assistant, create, navigate, upsert, load]);

  const send = (content) => run({ content });
  const stop = () => abortRef.current?.abort();
  const regenerate = () => {
    setMessages((p) => (p.at(-1)?.role === 'assistant' ? p.slice(0, -1) : p));
    run({ content: '', regenerate: true });
  };

  const conv = items.find((c) => c.id === id);
  const info = getAssistant(assistant);
  const empty = !id ? messages.length === 0 : !loading && messages.length === 0 && !banner;
  const showTime = user?.preferences?.showTimestamps ?? true;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-6 lg:px-10">
        <h1 className="truncate font-display text-lg">{conv?.title || 'New conversation'}</h1>
        {info.key !== 'general' && (
          <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">{info.name}</span>
        )}
      </header>

      <div ref={scrollRef} onScroll={onScroll} className="relative min-h-0 flex-1 overflow-y-auto">
        {loading ? (
          <p className="mx-auto max-w-3xl px-6 py-10 text-sm text-muted">Loading conversation…</p>
        ) : empty ? (
          <WelcomeScreen assistantKey={assistant} onPick={send} />
        ) : (
          <div className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-8">
            {messages.map((m, i) => (
              <MessageBubble
                key={m.id}
                message={m}
                streaming={streaming && m.id === TMP_AI}
                isLast={i === messages.length - 1}
                showTime={showTime}
                onRegenerate={regenerate}
              />
            ))}
          </div>
        )}
      </div>

      <div className="relative shrink-0 px-6 pb-5 pt-2">
        {showJump && (
          <button
            onClick={jump}
            className="absolute -top-10 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs shadow-sm"
            aria-label="Jump to latest message"
          >
            <ArrowDown size={13} /> Latest
          </button>
        )}
        <div className="mx-auto max-w-3xl">
          {banner && (
            <p className="mb-3 rounded-lg border border-red-500/40 bg-red-500/5 px-3 py-2 text-sm text-red-600 dark:text-red-400" role="alert">
              {banner}
            </p>
          )}
          <MessageComposer key={draft.key} initial={draft.text} onSend={send} onStop={stop} streaming={streaming} />
          <p className="mt-2 text-center text-xs text-muted">MIRAQ can make mistakes. Check important information.</p>
        </div>
      </div>
    </div>
  );
}