import { Link } from 'react-router-dom';

export default function ExploreCard({ assistant }) {
  const Icon = assistant.icon;
  return (
    <article className="grid gap-x-8 gap-y-4 border-t border-line py-8 sm:grid-cols-[4.5rem_1fr]">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-line text-violet">
        <Icon size={22} strokeWidth={1.6} />
      </div>
      <div>
        <h2 className="font-display text-3xl font-light">{assistant.name}</h2>
        <p className="mt-1 text-[15.5px]">{assistant.tagline}</p>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{assistant.description}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {assistant.starters.map((s) => (
            <li key={s}>
              <Link to={`/app?assistant=${assistant.key}&q=${encodeURIComponent(s)}`} className="inline-block rounded-full border border-line px-3.5 py-1.5 text-xs text-muted transition-colors hover:border-violet hover:text-violet">
                {s}
              </Link>
            </li>
          ))}
        </ul>
        <Link to={`/app?assistant=${assistant.key}`} className="btn btn-ghost mt-6">Start a {assistant.name.toLowerCase()} chat</Link>
      </div>
    </article>
  );
}
