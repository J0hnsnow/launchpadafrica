import { ArrowUpRight, Boxes, FlagTriangleRight, MessagesSquare, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from './Reveal';

const features = [
  { title: 'Startup showcase', text: 'Browse startup profiles and see which teams lead the growth leaderboard.', to: '/launchpad', link: 'Explore projects', icon: Boxes },
  { title: 'Hackathons', text: 'Submit a project, judge entries, and follow the scores as teams compete.', to: '/hackathons', link: 'Find a hackathon', icon: FlagTriangleRight },
  { title: 'Investor tools', text: 'Explore startups, fund a project, and track contributions through project wallets.', to: '/investor/explore', link: 'Explore as an investor', icon: Wallet },
  { title: 'Community rooms', text: 'Meet builders and investors in live chat rooms. Ask for feedback and share what you’ve shipped.', to: '/community', link: 'Enter the community', icon: MessagesSquare },
];

function FeatureDrawing({ index }: { index: number }) {
  const drawings = [
    <g key="layers">{[30, 15, 0].map(n => <path key={n} d="m21 40 40-21 40 21-40 21z" transform={'translate(0 ' + n + ')'} />)}<path d="M61 19V4m40 36 11-6M20 40l-9-5" strokeDasharray="2 3" /></g>,
    <g key="flag"><path d="m21 90 40-20 40 20-40 21zM49 76V16l38 8-16 10 13 10-35-7" /><path d="m30 89 30-15 30 15M55 22l22 5-12 6 9 6-19-4" /><circle cx="49" cy="16" r="2" /></g>,
    <g key="wallet">{[30, 15, 0].map(n => <g key={n} transform={'translate(0 ' + n + ')'}><path d="M24 42v9c0 10 74 10 74 0v-9" /><ellipse cx="61" cy="42" rx="37" ry="11" /></g>)}<path d="m49 42 10-4 14 3-12 5z" /></g>,
    <g key="rooms"><path d="m20 38 42-21 33 17v28L70 75l-9 14V78l-7-4M20 38v27l11 6v11l11-6 24-13V37L52 30" /><path d="m20 38 22 12 24-13M42 50v26m25-29 17-8m-17 17 12-6" /><path d="m26 53 10 5m-10 1 8 4" /></g>,
  ];
  return <svg className="lp-feature-art" viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">{drawings[index]}</svg>;
}

export function Features() {
  return (
    <section className="lp-section lp-platform" aria-labelledby="features-title">
      <div className="lp-wrap">
        <Reveal><p className="lp-kicker">The platform</p><h2 id="features-title" className="lp-heading">Tools for the next stage.</h2></Reveal>
        <div className="lp-features">
          {features.map(({ title, text, to, link, icon: Icon }, i) => (
            <Reveal key={to} delay={(i % 2) * .08}>
              <Link className={'lp-feature lp-feature-' + i} to={to}>
                <FeatureDrawing index={i} /><Icon size={23} strokeWidth={1.6} className="lp-feature-icon" />
                <h3>{title}</h3><p className="lp-copy">{text}</p>
                <span className="lp-text-link">{link}<ArrowUpRight size={15} /></span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
