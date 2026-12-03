import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

/** compact = single button cycling light/dark; otherwise a segmented control. */
export default function ThemeToggle({ compact = false }) {
  const { theme, resolved, setTheme } = useTheme();
  const { user, updateProfile } = useAuth();

  const choose = (value) => {
    setTheme(value);
    if (user) updateProfile({ preferences: { theme: value } }).catch(() => {});
  };

  if (compact) {
    const next = resolved === 'dark' ? 'light' : 'dark';
    const Icon = resolved === 'dark' ? Sun : Moon;
    return (
      <button className="icon-btn" onClick={() => choose(next)} aria-label={`Switch to ${next} mode`}>
        <Icon size={18} />
      </button>
    );
  }

  return (
    <div role="radiogroup" aria-label="Theme" className="inline-flex rounded-full border border-line bg-surface p-1">
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          role="radio"
          aria-checked={theme === value}
          onClick={() => choose(value)}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm transition-colors ${
            theme === value ? 'bg-ink text-bg' : 'text-muted hover:text-ink'
          }`}
        >
          <Icon size={15} /> {label}
        </button>
      ))}
    </div>
  );
}
