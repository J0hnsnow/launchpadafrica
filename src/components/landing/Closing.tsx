import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';
import { Reveal } from './Reveal';

export function Closing() {
  return (
    <>
      <section className="lp-final" aria-labelledby="final-title">
        <div className="lp-final-arcs" aria-hidden="true"><i /><i /><i /><i /></div>
        <div className="lp-wrap">
          <Reveal>
            <h2 id="final-title" className="lp-heading">Give your startup<br />a <em>launchpad.</em></h2>
            <p className="lp-copy">Put your project in front of builders, hosts, and investors across Africa.</p>
            <Link className="lp-btn" to="/signup">Create your profile <ArrowUpRight size={17} /></Link>
          </Reveal>
        </div>
      </section>
      <footer className="lp-footer" role="contentinfo">
        <div className="lp-wrap lp-foot-inner">
          <Link to="/" aria-label="LaunchpadAFRICA home"><BrandMark /></Link>
          <nav aria-label="Footer navigation">
            <Link to="/about">About</Link><Link to="/community">Community</Link>
            <Link to="/hackathons">Hackathons</Link><Link to="/launchpad">Launchpad</Link>
            <Link to="/login">Log in</Link><Link to="/signup">Sign up</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
