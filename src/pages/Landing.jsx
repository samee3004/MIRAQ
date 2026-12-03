import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import MiraqLogo from '../components/MiraqLogo.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import OrbitScene from '../components/OrbitScene.jsx';

const line = { hidden: { opacity: 0, y: 28 }, show: (i) => ({ opacity: 1, y: 0, transition: { delay: 0.12 * i, duration: 0.7, ease: [0.2, 0.7, 0.2, 1] } }) };

const FEATURES = [
  ['Replies that stream', 'Words appear as they are written. If the answer is heading the wrong way, stop it mid-sentence and keep what was written.'],
  ['Conversations that stay', 'Every chat is saved to your account. Rename it, search it, or pick it up next week. MIRAQ reads recent messages for context.'],
  ['Five focused assistants', 'Writing, coding, learning, research and creative each start from a different brief, so you spend less time explaining what you need.'],
  ['Markdown and code, done properly', 'Headings, tables and lists render cleanly. Code is highlighted and copies in one click.'],
  ['Your key stays on the server', 'The AI provider key lives in server environment variables. The browser only ever talks to your own API.'],
];

const STEPS = [
  ['Create an account', 'Sign up with an email and password. It takes under a minute.'],
  ['Choose a focus, or start blank', 'Pick an assistant from Explore, or just type. You can change direction at any point.'],
  ['Talk it through', 'Regenerate an answer, copy what you need, and return to the conversation whenever you like.'],
];

const TECH = [
  ['Interface', 'React, Vite, Tailwind CSS and Framer Motion.'],
  ['API', 'Node.js and Express REST endpoints, with JWT sessions, bcrypt-hashed passwords, input validation and rate limiting.'],
  ['Data', 'MongoDB through Mongoose. Conversations and messages are scoped to the signed-in user.'],
  ['Intelligence', 'A provider layer that talks to Anthropic or any OpenAI-compatible API, streamed to the browser over server-sent events.'],
];

export default function Landing() {
  const { user } = useAuth();
  const cta = user ? { to: '/app', label: 'Open your workspace' } : { to: '/signup', label: 'Start chatting' };

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <Link to="/" aria-label="MIRAQ home"><MiraqLogo /></Link>
        <nav className="hidden items-center gap-8 text-sm text-muted md:flex" aria-label="Primary">
          <a href="#features" className="hover:text-ink">Features</a>
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#technology" className="hover:text-ink">Technology</a>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle compact />
          {!user && <Link to="/login" className="hidden px-3 text-sm sm:inline">Log in</Link>}
          <Link to={cta.to} className="btn btn-primary">{user ? 'Workspace' : 'Get started'}</Link>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-6 pb-24 pt-10 lg:grid-cols-[1.15fr_1fr] lg:px-10 lg:pt-16">
          <div>
            <motion.h1 className="font-display text-[clamp(3.2rem,8vw,7rem)] font-light leading-[0.95] tracking-tight" initial="hidden" animate="show">
              <motion.span custom={0} variants={line} className="block">Think beyond.</motion.span>
              <motion.span custom={1} variants={line} className="block pl-[0.6em] italic text-violet">Discover more.</motion.span>
            </motion.h1>
            <motion.p custom={3} variants={line} initial="hidden" animate="show" className="mt-8 max-w-md text-lg leading-8 text-muted">
              MIRAQ is a conversation space for writing, building, learning and research. Ask a question, follow the thread, and come back to it later.
            </motion.p>
            <motion.div custom={4} variants={line} initial="hidden" animate="show" className="mt-10 flex flex-wrap items-center gap-4">
              <Link to={cta.to} className="btn btn-primary !px-7 !py-3.5 text-base">{cta.label}</Link>
              <a href="#how" className="btn btn-ghost !px-7 !py-3.5 text-base">See how it works</a>
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3, duration: 0.9 }}>
            <OrbitScene />
            <p className="mt-2 text-center text-xs text-muted">Hover an assistant to preview what it is for.</p>
          </motion.div>
        </section>

        <section id="features" className="border-t border-line bg-surface">
          <div className="mx-auto grid max-w-7xl gap-12 px-6 py-24 lg:grid-cols-[1fr_1.4fr] lg:px-10">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <h2 className="max-w-[14ch] font-display text-5xl font-light leading-[1.05]">Built for conversations that go somewhere</h2>
              <p className="mt-5 max-w-sm leading-7 text-muted">The details that make a long working session comfortable.</p>
            </div>
            <ul className="divide-y divide-line border-y border-line">
              {FEATURES.map(([t, d]) => (
                <li key={t} className="grid gap-2 py-7 sm:grid-cols-[13rem_1fr] sm:gap-8">
                  <h3 className="font-display text-xl">{t}</h3>
                  <p className="leading-7 text-muted">{d}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
          <h2 className="font-display text-5xl font-light">How it works</h2>
          <ol className="mt-14 grid gap-12 md:grid-cols-3">
            {STEPS.map(([t, d], i) => (
              <li key={t} className={i === 1 ? 'md:mt-12' : i === 2 ? 'md:mt-24' : ''}>
                <span className="font-display text-6xl font-light text-violet">{i + 1}</span>
                <h3 className="mt-3 font-display text-2xl">{t}</h3>
                <p className="mt-2 max-w-xs leading-7 text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="technology" className="border-t border-line bg-ink text-bg dark:bg-sunken dark:text-ink">
          <div className="mx-auto grid max-w-7xl gap-12 px-6 py-24 lg:grid-cols-[1fr_1.4fr] lg:px-10">
            <h2 className="max-w-[12ch] font-display text-5xl font-light leading-[1.05]">Plain, solid engineering</h2>
            <dl className="divide-y divide-[#F6F2E9]/15">
              {TECH.map(([k, v]) => (
                <div key={k} className="grid gap-1 py-6 sm:grid-cols-[10rem_1fr] sm:gap-8">
                  <dt className="font-display text-xl">{k}</dt>
                  <dd className="leading-7 opacity-75">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-28 lg:px-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-5xl font-light leading-[1.05] sm:text-6xl">Start with a question.</h2>
            <p className="mt-5 text-lg text-muted">Your first conversation is one message away.</p>
            <Link to={cta.to} className="btn btn-primary mt-8 !px-7 !py-3.5 text-base">{cta.label}</Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <div>
            <MiraqLogo size={22} />
            <p className="mt-2 text-sm text-muted">Think Beyond. Discover More.</p>
          </div>
          <nav className="flex gap-6 text-sm text-muted" aria-label="Footer">
            <a href="#features" className="hover:text-ink">Features</a>
            <a href="#technology" className="hover:text-ink">Technology</a>
            <Link to="/login" className="hover:text-ink">Log in</Link>
          </nav>
          <p className="text-xs text-muted">© {new Date().getFullYear()} MIRAQ</p>
        </div>
      </footer>
    </div>
  );
}
