import { ArrowRight, Blocks, Compass, Flag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from './Reveal';
import './closing.css';

const audiences = [
  { name: 'For builders', icon: Blocks, copy: 'Give your startup a home. Show what you’ve shipped and tell investors what it will take to grow.', link: 'Join as a builder', to: '/signup?role=builder' },
  { name: 'For investors', icon: Compass, copy: 'Find teams by stage and sector. Read their profiles and decide which projects you want to back.', link: 'Join as an investor', to: '/signup?role=investor' },
  { name: 'For hackathon hosts', icon: Flag, copy: 'Bring teams together around a challenge. Invite judges, set criteria, and publish a scoreboard.', link: 'Explore hackathons', to: '/hackathons' },
];

export function Audiences() {
  return (
    <section className="lp-section lp-audience" aria-labelledby="audience-title">
      <div className="lp-wrap">
        <Reveal><p className="lp-kicker">Get involved</p><h2 className="lp-heading" id="audience-title">Find your place.</h2></Reveal>
        <div className="lp-roles">
          {audiences.map(({ name, icon: Icon, copy, link, to }, i) => (
            <Reveal key={name} delay={i * .06}>
              <article className="lp-role">
                <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
                <h3>{name}</h3><p className="lp-copy">{copy}</p>
                <Link className="lp-text-link" to={to}>{link} <ArrowRight size={15} /></Link>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
