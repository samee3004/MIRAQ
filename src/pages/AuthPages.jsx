import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api, errorMessage } from '../lib/api.js';
import { validateEmail, validateName, validatePassword } from '../lib/validate.js';
import MiraqLogo from '../components/MiraqLogo.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';

function Shell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-6 py-6 sm:px-12">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="MIRAQ home"><MiraqLogo /></Link>
          <ThemeToggle compact />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="font-display text-4xl font-light">{title}</h1>
          {subtitle && <p className="mt-2 text-sm leading-6 text-muted">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          <div className="mt-8 text-sm text-muted">{footer}</div>
        </div>
      </div>
      <aside className="relative hidden overflow-hidden bg-ink lg:block" aria-hidden="true">
        <svg viewBox="0 0 600 800" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
          {[120, 220, 330, 450].map((r, i) => (
            <circle key={r} cx="520" cy="260" r={r} fill="none" stroke="#F6F2E9" strokeOpacity={0.18 - i * 0.03} strokeDasharray={i === 1 ? '2 7' : undefined} />
          ))}
          <circle cx="520" cy="140" r="6" fill="#4FD1E0" />
          <circle cx="410" cy="370" r="9" fill="#7B5CFF" />
        </svg>
        <p className="absolute bottom-12 left-12 max-w-xs font-display text-4xl font-light leading-tight text-[#F6F2E9]">Think beyond. Discover more.</p>
      </aside>
    </div>
  );
}

function Field({ id, label, error, hint, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <input id={id} className={`field ${error ? '!border-red-500' : ''}`} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined} {...props} />
      {error ? <p id={`${id}-e`} className="mt-1.5 text-xs text-red-600 dark:text-red-400">{error}</p> : hint ? <p id={`${id}-h`} className="mt-1.5 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

const FormError = ({ msg }) => msg ? <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/5 px-3 py-2 text-sm text-red-600 dark:text-red-400">{msg}</p> : null;

function useGuest() {
  const { user } = useAuth();
  return user;
}

export function Login() {
  const { login } = useAuth();
  const user = useGuest();
  const navigate = useNavigate();
  const from = useLocation().state?.from || '/app';
  const [f, setF] = useState({ email: '', password: '' });
  const [errs, setErrs] = useState({});
  const [formErr, setFormErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/app" replace />;

  const submit = async (e) => {
    e.preventDefault();
    const next = { email: validateEmail(f.email), password: f.password ? '' : 'Enter your password' };
    setErrs(next);
    if (next.email || next.password) return;
    setBusy(true); setFormErr('');
    try { await login({ email: f.email.trim(), password: f.password }); navigate(from, { replace: true }); }
    catch (x) { setFormErr(errorMessage(x)); } finally { setBusy(false); }
  };

  return (
    <Shell title="Welcome back" subtitle="Log in to continue your conversations." footer={<>New to MIRAQ? <Link to="/signup" className="text-ink underline underline-offset-2">Create an account</Link></>}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field id="email" label="Email" type="email" autoComplete="email" value={f.email} error={errs.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <Field id="password" label="Password" type="password" autoComplete="current-password" value={f.password} error={errs.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <div className="text-right"><Link to="/forgot-password" className="text-xs text-muted underline underline-offset-2 hover:text-ink">Forgot password?</Link></div>
        <FormError msg={formErr} />
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
    </Shell>
  );
}

export function Signup() {
  const { signup } = useAuth();
  const user = useGuest();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [errs, setErrs] = useState({});
  const [formErr, setFormErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/app" replace />;

  const submit = async (e) => {
    e.preventDefault();
    const next = { name: validateName(f.name), email: validateEmail(f.email), password: validatePassword(f.password) };
    setErrs(next);
    if (Object.values(next).some(Boolean)) return;
    setBusy(true); setFormErr('');
    try { await signup({ name: f.name.trim(), email: f.email.trim(), password: f.password }); navigate('/app', { replace: true }); }
    catch (x) { setFormErr(errorMessage(x)); } finally { setBusy(false); }
  };

  return (
    <Shell title="Create your account" subtitle="Save your conversations and pick them up anywhere." footer={<>Already have an account? <Link to="/login" className="text-ink underline underline-offset-2">Log in</Link></>}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field id="name" label="Name" autoComplete="name" value={f.name} error={errs.name} maxLength={60} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Field id="email" label="Email" type="email" autoComplete="email" value={f.email} error={errs.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <Field id="password" label="Password" type="password" autoComplete="new-password" value={f.password} error={errs.password} hint="At least 8 characters, with a letter and a number." onChange={(e) => setF({ ...f, password: e.target.value })} />
        <FormError msg={formErr} />
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
    </Shell>
  );
}

export function Forgot() {
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const [sent, setSent] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const v = validateEmail(email);
    if (v) return setErr(v);
    setBusy(true); setErr('');
    try { const r = await api.post('/auth/forgot', { email: email.trim() }); setSent(r.data.message); }
    catch (x) { setErr(errorMessage(x)); } finally { setBusy(false); }
  };

  return (
    <Shell title="Reset your password" subtitle="Enter your email and we’ll send a link that works for 30 minutes." footer={<Link to="/login" className="text-ink underline underline-offset-2">Back to log in</Link>}>
      {sent ? <p role="status" className="rounded-lg border border-line bg-surface px-4 py-3 text-sm leading-6">{sent}</p> : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <Field id="email" label="Email" type="email" autoComplete="email" value={email} error={err} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
        </form>
      )}
    </Shell>
  );
}

export function Reset() {
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const v = validatePassword(password);
    if (v) return setErr(v);
    setBusy(true); setErr('');
    try { await resetPassword({ token, password }); navigate('/app', { replace: true }); }
    catch (x) { setErr(errorMessage(x)); } finally { setBusy(false); }
  };

  if (!token) return <Shell title="Link not valid" subtitle="This reset link is missing its token. Request a new one." footer={<Link to="/forgot-password" className="text-ink underline underline-offset-2">Request a new link</Link>} />;
  return (
    <Shell title="Choose a new password" subtitle="You’ll be signed in on this device afterwards." footer={null}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field id="password" label="New password" type="password" autoComplete="new-password" value={password} error={err} hint="At least 8 characters, with a letter and a number." onChange={(e) => setPassword(e.target.value)} />
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Saving…' : 'Save password'}</button>
      </form>
    </Shell>
  );
}
