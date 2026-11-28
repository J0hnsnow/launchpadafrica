import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { PointerEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';

function magneticPull(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== 'mouse' || !matchMedia('(min-width: 768px) and (hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
  const link = event.currentTarget;
  const rect = link.getBoundingClientRect();
  link.style.setProperty('--pull-x', ((event.clientX - rect.left) / rect.width - .5) * 11 + 'px');
  link.style.setProperty('--pull-y', ((event.clientY - rect.top) / rect.height - .5) * 9 + 'px');
}

export function FlightButton({ to, children, quiet = false, paused = false }: {
  to: string; children: ReactNode; quiet?: boolean; paused?: boolean;
}) {
  return (
    <Link to={to} className="flight-button" onPointerMove={paused ? undefined : magneticPull}
      onPointerLeave={event => {
        event.currentTarget.style.removeProperty('--pull-x');
        event.currentTarget.style.removeProperty('--pull-y');
      }}>
      <span className={quiet ? 'flight-button-face is-quiet' : 'flight-button-face'}>{children}</span>
    </Link>
  );
}

export function FlightHero({ paused }: { paused: boolean }) {
  return (
    <section className="flight-screen flight-hero" aria-labelledby="flight-title">
      <div className="lp-wrap flight-hero-inner">
        <h1 id="flight-title">Build here.<br />Go <em>beyond.</em></h1>
        <p>Launch your startup with Africa’s builders and backers.</p>
        <div className="flight-actions">
          <FlightButton to="/signup" paused={paused}>Get started <ArrowUpRight size={18} /></FlightButton>
          <FlightButton to="/launchpad" quiet paused={paused}>Explore projects <ArrowRight size={17} /></FlightButton>
        </div>
      </div>
      <a className="flight-scroll" href="#how-it-works"><span><ArrowDown size={16} /></span>Scroll</a>
    </section>
  );
}
