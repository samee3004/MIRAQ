// The mark: an orbit ring with a satellite and a tail that completes the Q.
export function MiraqMark({ size = 28, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="9" stroke="currentColor" strokeWidth="2.4" />
      <path d="M20.5 20.5 27 27" stroke="rgb(var(--violet-soft))" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="16" cy="7" r="2.4" fill="rgb(var(--cyan))" />
    </svg>
  );
}

export default function MiraqLogo({ size = 28, withWord = true, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-ink ${className}`}>
      <MiraqMark size={size} />
      {withWord && (
        <span className="font-display text-[1.35rem] font-medium leading-none tracking-[0.18em]">MIRAQ</span>
      )}
    </span>
  );
}
