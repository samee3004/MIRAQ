import { ASSISTANTS } from '../lib/assistants.js';
import ExploreCard from '../components/ExploreCard.jsx';

export default function Explore() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-12 lg:grid-cols-[1fr_1.7fr] lg:px-10">
      <div className="lg:sticky lg:top-12 lg:self-start">
        <h1 className="max-w-[10ch] font-display text-6xl font-light leading-[1]">Explore</h1>
        <p className="mt-5 max-w-xs leading-7 text-muted">Each assistant starts from a different brief. Pick one, or open a blank chat from the sidebar.</p>
      </div>
      <div className="border-b border-line">
        {ASSISTANTS.map((a) => <ExploreCard key={a.key} assistant={a} />)}
      </div>
    </div>
  );
}
