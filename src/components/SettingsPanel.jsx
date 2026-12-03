import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../lib/api.js';
import { validateName, validatePassword } from '../lib/validate.js';
import ThemeToggle from './ThemeToggle.jsx';

const TABS = ['Profile', 'Appearance', 'Chat', 'Account'];

function Status({ ok, error }) {
  if (error) return <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>;
  if (ok) return <p role="status" className="text-sm text-cyan">{ok}</p>;
  return null;
}

function Section({ title, hint, children }) {
  return (
    <section className="grid gap-4 border-t border-line py-8 md:grid-cols-[14rem_1fr]">
      <div>
        <h3 className="font-display text-xl">{title}</h3>
        {hint && <p className="mt-1 text-sm leading-6 text-muted">{hint}</p>}
      </div>
      <div className="max-w-lg space-y-4">{children}</div>
    </section>
  );
}

function Toggle({ checked, onChange, label, hint }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-6">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden="true" className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-violet peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-violet after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
    </label>
  );
}

function ProfileTab() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user.name);
  const [state, setState] = useState({});
  const save = async (e) => {
    e.preventDefault();
    const err = validateName(name);
    if (err) return setState({ error: err });
    try { await updateProfile({ name: name.trim() }); setState({ ok: 'Profile saved.' }); } catch (x) { setState({ error: errorMessage(x) }); }
  };
  return (
    <Section title="Profile" hint="How you appear in MIRAQ.">
      <form onSubmit={save} className="space-y-4">
        <div><label htmlFor="name" className="mb-1.5 block text-sm font-medium">Name</label><input id="name" className="field" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></div>
        <div><label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label><input id="email" className="field opacity-70" value={user.email} disabled /></div>
        <Status {...state} />
        <button className="btn btn-primary">Save profile</button>
      </form>
    </Section>
  );
}

function AppearanceTab() {
  return (
    <Section title="Theme" hint="Choose light, dark, or follow your device.">
      <ThemeToggle />
    </Section>
  );
}

function ChatTab() {
  const { user, updateProfile } = useAuth();
  const p = user.preferences;
  const [instructions, setInstructions] = useState(p.customInstructions || '');
  const [state, setState] = useState({});
  const patch = async (preferences) => {
    try { await updateProfile({ preferences }); setState({ ok: 'Saved.' }); } catch (x) { setState({ error: errorMessage(x) }); }
  };
  return (
    <>
      <Section title="Composer" hint="How the message box behaves.">
        <Toggle label="Send with Enter" hint="Off: use Ctrl+Enter to send and Enter for a new line." checked={p.sendOnEnter} onChange={(v) => patch({ sendOnEnter: v })} />
        <Toggle label="Show timestamps" hint="Display the time under each message." checked={p.showTimestamps} onChange={(v) => patch({ showTimestamps: v })} />
        <Status {...state} />
      </Section>
      <Section title="Custom instructions" hint="Sent with every conversation so replies fit how you work.">
        <label htmlFor="ci" className="sr-only">Custom instructions</label>
        <textarea id="ci" className="field min-h-32" maxLength={1000} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="For example: I'm a backend developer. Keep answers concise and show code first." />
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted">{instructions.length}/1000</span>
          <button className="btn btn-primary" onClick={() => patch({ customInstructions: instructions })}>Save instructions</button>
        </div>
      </Section>
    </>
  );
}

function AccountTab() {
  const { changePassword, deleteAccount, logout } = useAuth();
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [pwState, setPwState] = useState({});
  const [confirm, setConfirm] = useState('');
  const [delState, setDelState] = useState({});
  const [armed, setArmed] = useState(false);

  const submitPw = async (e) => {
    e.preventDefault();
    const err = validatePassword(pw.newPassword);
    if (err) return setPwState({ error: err });
    try { await changePassword(pw); setPw({ currentPassword: '', newPassword: '' }); setPwState({ ok: 'Password changed. Other devices have been signed out.' }); } catch (x) { setPwState({ error: errorMessage(x) }); }
  };
  const del = async (e) => {
    e.preventDefault();
    try { await deleteAccount(confirm); } catch (x) { setDelState({ error: errorMessage(x) }); }
  };

  return (
    <>
      <Section title="Password" hint="Changing it signs you out everywhere else.">
        <form onSubmit={submitPw} className="space-y-4">
          <div><label htmlFor="cur" className="mb-1.5 block text-sm font-medium">Current password</label><input id="cur" type="password" autoComplete="current-password" className="field" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
          <div><label htmlFor="new" className="mb-1.5 block text-sm font-medium">New password</label><input id="new" type="password" autoComplete="new-password" className="field" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></div>
          <Status {...pwState} />
          <button className="btn btn-primary" disabled={!pw.currentPassword || !pw.newPassword}>Change password</button>
        </form>
      </Section>
      <Section title="Log out" hint="End this session on this device.">
        <button className="btn btn-ghost" onClick={logout}><LogOut size={16} /> Log out</button>
      </Section>
      <Section title="Delete account" hint="Removes your account and every conversation. This cannot be undone.">
        {!armed ? (
          <button className="btn btn-danger" onClick={() => setArmed(true)}>Delete my account</button>
        ) : (
          <form onSubmit={del} className="space-y-3">
            <label htmlFor="delpw" className="block text-sm font-medium">Enter your password to confirm</label>
            <input id="delpw" type="password" autoComplete="current-password" className="field" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            <Status {...delState} />
            <div className="flex gap-3">
              <button className="btn btn-danger" disabled={!confirm}>Permanently delete</button>
              <button type="button" className="btn btn-ghost" onClick={() => { setArmed(false); setConfirm(''); }}>Cancel</button>
            </div>
          </form>
        )}
      </Section>
    </>
  );
}

export default function SettingsPanel() {
  const [tab, setTab] = useState('Profile');
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-10 lg:px-10">
      <h1 className="font-display text-5xl font-light">Settings</h1>
      <div role="tablist" aria-label="Settings sections" className="mt-8 flex gap-1 overflow-x-auto">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-full px-4 py-2 text-sm transition-colors ${tab === t ? 'bg-ink text-bg' : 'text-muted hover:text-ink'}`}>{t}</button>
        ))}
      </div>
      <div className="mt-6" role="tabpanel">
        {tab === 'Profile' && <ProfileTab />}
        {tab === 'Appearance' && <AppearanceTab />}
        {tab === 'Chat' && <ChatTab />}
        {tab === 'Account' && <AccountTab />}
      </div>
    </div>
  );
}
