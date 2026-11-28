import * as Tabs from '@radix-ui/react-tabs';
import { ArrowRight, ArrowUpRight, CalendarDays, Layers3, RefreshCw, Signal } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from './Reveal';
import type { LandingFeed } from './useLandingFeed';
import './proof.css';

function FeedPanel({ pending, failed, retry, empty, children }: {
  pending: boolean; failed: boolean; retry: () => void; empty: string; children: ReactNode[];
}) {
  if (pending) return <div className="lp-feed-loading" role="status"><span className="sr-only">Loading entries</span><i /><i /><i /></div>;
  if (children.length) return <ul className="lp-feed-list">{children}</ul>;
  if (failed) return <div className="lp-feed-message" role="status">
    <Signal size={22} /><p>This feed is temporarily unavailable.</p>
    <button type="button" className="lp-text-link" onClick={retry}><RefreshCw size={14} /> Try again</button>
  </div>;
  return <p className="lp-feed-message">{empty}</p>;
}

function Row({ marker, name, description, meta, to }: {
  marker: ReactNode; name: string; description?: string | null; meta?: string | null; to?: string;
}) {
  return (
    <li>
      <span className="lp-row-mark" aria-hidden="true">{marker}</span>
      <div className="lp-row-body">
        <h3>{to ? <Link to={to}>{name} <ArrowUpRight size={13} /></Link> : name}</h3>
        {description && <p>{description}</p>}
      </div>
      {meta && <span className="lp-row-meta">{meta.replace(/_/g, ' ')}</span>}
    </li>
  );
}

export function LiveProof({ feed }: { feed: LandingFeed }) {
  const { startups, rankings, hackathons } = feed;
  const projects = (startups.data ?? []).filter(s => s.stage?.toLowerCase() !== 'archived').slice(0, 3);
  return (
    <section className="lp-section" aria-labelledby="proof-title">
      <div className="lp-wrap lp-proof-grid">
        <Reveal>
          <p className="lp-kicker">Network activity</p>
          <h2 id="proof-title" className="lp-heading">On the launchpad.</h2>
          <p className="lp-copy">Meet the teams showcasing their work. Follow the growth leaderboard and the hackathons bringing builders together.</p>
          <Link className="lp-text-link" to="/launchpad">View all projects <ArrowRight size={16} /></Link>
        </Reveal>
        <Tabs.Root className="lp-feed" defaultValue="Startups">
          <Tabs.List aria-label="Network activity feeds" className="lp-feed-tabs">
            {['Startups', 'Leaderboard', 'Hackathons'].map(tab => <Tabs.Trigger value={tab} key={tab}>{tab}</Tabs.Trigger>)}
          </Tabs.List>
          <Tabs.Content value="Startups">
            <FeedPanel pending={startups.isPending} failed={startups.isError} retry={startups.refetch} empty="No startups have been listed yet.">
              {projects.map(s => <Row key={s.id} name={s.name} to={'/startup/' + s.id} marker={<Layers3 size={18} />}
                description={s.tagline || s.description} meta={s.stage} />)}
            </FeedPanel>
          </Tabs.Content>
          <Tabs.Content value="Leaderboard">
            <FeedPanel pending={rankings.isPending} failed={rankings.isError} retry={rankings.refetch} empty="Rankings will appear when startups enter the leaderboard.">
              {(rankings.data ?? []).slice(0, 3).map(r => <Row key={r.startup_id} name={r.startup.name} to={'/startup/' + r.startup_id}
                marker={'#' + r.rank} description={r.startup.description} meta={r.startup.growth ? r.growth_rate + ' growth' : undefined} />)}
            </FeedPanel>
          </Tabs.Content>
          <Tabs.Content value="Hackathons">
            <FeedPanel pending={hackathons.isPending} failed={hackathons.isError} retry={hackathons.refetch} empty="No hackathons have been listed yet.">
              {(hackathons.data ?? []).slice(0, 3).map(h => <Row key={h.id} marker={<CalendarDays size={18} />} name={h.name} description={h.location || h.description} meta={h.status} />)}
            </FeedPanel>
            <Link className="lp-text-link lp-events-link" to="/hackathons">Browse hackathons <ArrowRight size={15} /></Link>
          </Tabs.Content>
        </Tabs.Root>
      </div>
    </section>
  );
}
