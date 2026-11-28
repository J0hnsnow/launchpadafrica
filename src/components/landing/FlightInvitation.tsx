import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';
import { FlightButton } from './FlightHero';

export function FlightInvitation({ paused }: { paused: boolean }) {
  return (
    <section className="flight-screen flight-chapter flight-invitation" aria-labelledby="invitation-heading">
      <div className="flight-horizon" aria-hidden="true"><i /><i /><i /></div>
      <div className="lp-wrap flight-invite-copy">
        <h2 id="invitation-heading">Your turn to <em>launch.</em></h2>
        <div className="flight-actions">
          <FlightButton to="/signup?role=builder" paused={paused}>Join as a builder <ArrowUpRight size={17} /></FlightButton>
          <FlightButton to="/signup?role=investor" quiet paused={paused}>Join as an investor <ArrowRight size={16} /></FlightButton>
        </div>
      </div>
      <footer className="flight-footer" role="contentinfo">
        <div className="lp-wrap">
          <Link to="/" aria-label="LaunchpadAFRICA home" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}><BrandMark /></Link>
          <nav aria-label="Footer navigation">
            <Link to="/about">About</Link><Link to="/community">Community</Link>
            <Link to="/hackathons">Hackathons</Link><Link to="/launchpad">Launchpad</Link>
            <Link to="/login">Log in</Link><Link to="/signup">Sign up</Link>
          </nav>
        </div>
      </footer>
    </section>
  );
}
