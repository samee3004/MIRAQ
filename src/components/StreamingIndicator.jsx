// A small satellite circling a ring while MIRAQ is writing.
export default function StreamingIndicator({ label = 'Thinking' }) {
  return (
    <div className="flex items-center gap-3 text-sm text-muted" role="status" aria-live="polite">
      <span className="relative inline-block h-5 w-5">
        <span className="absolute inset-0 rounded-full border border-line" />
        <span className="absolute inset-0 animate-orbit-fast">
          <span className="absolute left-1/2 top-[-2px] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-cyan" />
        </span>
      </span>
      {label}
    </div>
  );
}
