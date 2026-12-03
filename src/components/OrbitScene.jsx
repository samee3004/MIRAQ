import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ASSISTANTS } from '../lib/assistants.js';

// Static positions on three concentric rings; the rings themselves drift slowly.
const R = [180, 130, 80];
const NODES = ASSISTANTS.map((a, i) => {
  const ring = i % 3;
  const angle = (-90 + i * 72) * (Math.PI / 180);
  return { ...a, x: 260 + R[ring] * Math.cos(angle), y: 260 + R[ring] * Math.sin(angle) };
});

export default function OrbitScene() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 14 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 14 });

  useEffect(() => {
    if (!auto || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setActive((a) => (a + 1) % NODES.length), 3800);
    return () => clearInterval(t);
  }, [auto]);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 18);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 18);
  };
  const pick = (i) => { setAuto(false); setActive(i); };
  const a = NODES[active];

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[34rem]" onPointerMove={onMove} onPointerLeave={() => { mx.set(0); my.set(0); }}>
      <motion.svg viewBox="0 0 520 520" className="absolute inset-0 h-full w-full overflow-visible" style={{ x: mx, y: my }} role="group" aria-label="MIRAQ assistants">
        {R.map((r, i) => (
          <g key={r} className={`origin-center ${i === 1 ? 'animate-orbit-rev' : 'animate-orbit-slow'}`} style={{ transformOrigin: '260px 260px', transformBox: 'view-box' }}>
            <circle cx="260" cy="260" r={r} fill="none" stroke="rgb(var(--line))" strokeWidth="1" strokeDasharray={i === 2 ? '2 6' : undefined} />
            <circle cx={260 + r} cy="260" r="3" fill="rgb(var(--cyan))" />
          </g>
        ))}
        <circle cx="260" cy="260" r="52" fill="rgb(var(--surface))" stroke="rgb(var(--line))" />
        {NODES.map((n, i) => (
          <g key={n.key} role="button" tabIndex={0} aria-label={`${n.name} assistant`} aria-pressed={i === active}
            onMouseEnter={() => pick(i)} onFocus={() => pick(i)} onClick={() => pick(i)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && pick(i)} className="cursor-pointer">
            <circle cx={n.x} cy={n.y} r="26" fill="transparent" />
            <circle cx={n.x} cy={n.y} r={i === active ? 11 : 6.5} fill={i === active ? 'rgb(var(--violet-soft))' : 'rgb(var(--ink))'} style={{ transition: 'r .25s, fill .25s' }} />
            {i === active && <circle cx={n.x} cy={n.y} r="18" fill="none" stroke="rgb(var(--violet-soft))" strokeOpacity=".5" />}
            <text x={n.x} y={n.y + 32} textAnchor="middle" fontSize="13" fill={i === active ? 'rgb(var(--ink))' : 'rgb(var(--muted))'} fontFamily="Instrument Sans, sans-serif">{n.name}</text>
          </g>
        ))}
      </motion.svg>
      <div className="pointer-events-none absolute left-1/2 top-1/2 w-[9.5rem] -translate-x-1/2 -translate-y-1/2 text-center" aria-live="polite">
        <p className="font-display text-lg leading-tight">{a.name}</p>
        <p className="mt-1 text-[11px] leading-4 text-muted">“{a.starters[0]}”</p>
      </div>
    </div>
  );
}
