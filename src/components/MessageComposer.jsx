import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Square } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const MAX = 8000;

export default function MessageComposer({ onSend, onStop, streaming, initial = '' }) {
  const { user } = useAuth();
  const [value, setValue] = useState(initial);
  const ref = useRef(null);
  const sendOnEnter = user?.preferences?.sendOnEnter ?? true;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [value]);

  useEffect(() => { ref.current?.focus(); }, []);

  const submit = () => {
    const text = value.trim();
    if (!text || streaming) return;
    onSend(text);
    setValue('');
  };

  const onKeyDown = (e) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    const wantsSend = sendOnEnter ? !e.shiftKey : e.metaKey || e.ctrlKey;
    if (wantsSend) { e.preventDefault(); submit(); }
  };

  return (
    <div className="rounded-3xl border border-line bg-surface px-4 py-3 shadow-sm focus-within:border-violet">
      <label htmlFor="composer" className="sr-only">Message MIRAQ</label>
      <textarea
        id="composer"
        ref={ref}
        rows={1}
        value={value}
        maxLength={MAX}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Ask anything…"
        className="block max-h-[220px] w-full resize-none bg-transparent text-[15.5px] leading-7 placeholder:text-muted/70 focus:outline-none"
      />
      <div className="mt-1 flex items-center justify-between">
        <span className="text-xs text-muted">
          {value.length > MAX * 0.9 ? `${value.length}/${MAX}` : sendOnEnter ? 'Enter to send, Shift+Enter for a new line' : 'Ctrl+Enter to send'}
        </span>
        {streaming ? (
          <button onClick={onStop} className="inline-flex h-9 items-center gap-2 rounded-full border border-ink px-4 text-sm hover:bg-ink hover:text-bg" aria-label="Stop generating">
            <Square size={12} fill="currentColor" /> Stop
          </button>
        ) : (
          <button onClick={submit} disabled={!value.trim()} className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-ink text-bg transition-colors hover:bg-violet disabled:opacity-30" aria-label="Send message">
            <ArrowUp size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
