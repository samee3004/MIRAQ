import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getAssistant, ASSISTANTS } from '../lib/assistants.js';

export default function WelcomeScreen({ assistantKey, onPick }) {
  const { user } = useAuth();
  const assistant = getAssistant(assistantKey);
  const first = user?.name?.split(' ')[0];
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center px-6 py-10">
      <p className="text-sm text-muted">{assistant.key === 'general' ? greet : `${assistant.name} assistant`}</p>
      <h1 className="mt-2 max-w-[18ch] font-display text-5xl font-light leading-[1.05] sm:text-6xl">
        {assistant.key === 'general' ? `What shall we explore${first ? `, ${first}` : ''}?` : assistant.tagline}
      </h1>
      <ul className="mt-10 max-w-xl divide-y divide-line border-y border-line">
        {assistant.starters.map((s) => (
          <li key={s}>
            <button onClick={() => onPick(s)} className="w-full px-1 py-4 text-left text-[15.5px] transition-colors hover:text-violet">
              {s}
            </button>
          </li>
        ))}
      </ul>
      {assistant.key === 'general' && (
        <p className="mt-8 text-sm text-muted">
          Or start with a focus:{' '}
          {ASSISTANTS.map((a, i) => (
            <span key={a.key}>
              <Link to={`/app?assistant=${a.key}`} className="underline underline-offset-2 hover:text-ink">{a.name.toLowerCase()}</Link>
              {i < ASSISTANTS.length - 1 ? ', ' : '.'}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
