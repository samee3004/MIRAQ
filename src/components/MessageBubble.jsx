import { RefreshCw, TriangleAlert } from 'lucide-react';
import Markdown, { CopyButton } from './Markdown.jsx';
import StreamingIndicator from './StreamingIndicator.jsx';
import { MiraqMark } from './MiraqLogo.jsx';

const time = (d) => (d ? new Date(d).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '');

export default function MessageBubble({ message, streaming, isLast, showTime, onRegenerate }) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] sm:max-w-[72%]">
          <div className="whitespace-pre-wrap break-words rounded-2xl rounded-tr-md bg-violet/10 px-4 py-3 text-[15.5px] leading-7">
            {message.content}
          </div>
          {showTime && <p className="mt-1 pr-1 text-right text-xs text-muted">{time(message.createdAt)}</p>}
        </div>
      </div>
    );
  }

  const waiting = streaming && !message.content;
  return (
    <div className="grid grid-cols-[28px_1fr] gap-x-4">
      <div className="pt-1 text-ink"><MiraqMark size={24} /></div>
      <div className="min-w-0">
        {waiting ? <StreamingIndicator /> : <Markdown>{message.content}</Markdown>}
        {message.error && (
          <p className="mt-3 flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/5 px-3 py-2 text-sm text-red-600 dark:text-red-400" role="alert">
            <TriangleAlert size={16} className="mt-0.5 shrink-0" /> {message.error}
          </p>
        )}
        {message.status === 'stopped' && !message.error && !streaming && (
          <p className="mt-2 text-xs text-muted">Generation stopped.</p>
        )}
        {!streaming && message.content && (
          <div className="mt-3 flex items-center gap-4">
            <CopyButton getText={() => message.content} label="Copy" />
            {isLast && (
              <button onClick={onRegenerate} className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink">
                <RefreshCw size={14} /> Regenerate
              </button>
            )}
            {showTime && <span className="text-xs text-muted">{time(message.createdAt)}</span>}
          </div>
        )}
        {!streaming && !message.content && isLast && (
          <button onClick={onRegenerate} className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink">
            <RefreshCw size={14} /> Try again
          </button>
        )}
      </div>
    </div>
  );
}
