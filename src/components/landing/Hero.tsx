import { ArrowRight, ArrowUpRight, Layers3, Orbit, Radio, Trophy } from 'lucide-react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { Link } from 'react-router-dom';
import { OrbitAtlas } from './OrbitAtlas';
import type { LandingFeed } from './useLandingFeed';
import './hero.css';

const appear: Variants = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: .36 } } };

function NetworkStats({ feed }: { feed: LandingFeed }) {
  const stats = [
    { label: 'Active startup', value: feed.startups.data?.filter(s => s.stage?.toLowerCase() !== 'archived').length, icon: Layers3 },
    { label: 'Listed hackathon', value: feed.hackathons.data?.length, icon: Trophy },
    { label: 'Ranked startup', value: feed.rankings.data?.length, icon: Orbit },
  ].filter(stat => (stat.value ?? 0) > 0);
  const pending = feed.startups.isPending || feed.hackathons.isPending || feed.rankings.isPending;
  if (!stats.length && !pending) return null;
  return (
    <div className="lp-stats" aria-label="Platform statistics">
      <div className="lp-wrap lp-stats-inner">
        <span className="lp-status-label"><Radio size={17} /> Network snapshot</span>
        {stats.map(({ icon: Icon, label, value }) => (
          <div className="lp-stat" key={label}>
            <Icon size={18} strokeWidth={1.5} /><strong>{value?.toLocaleString()}</strong><span>{label}{value === 1 ? '' : 's'}</span>
          </div>
        ))}
        {!stats.length && pending && <div className="lp-stat-loading" role="status"><span className="sr-only">Loading platform statistics</span></div>}
      </div>
    </div>
  );
}

export function Hero({ feed }: { feed: LandingFeed }) {
  const reduced = useReducedMotion();
  return (
    <>
      <section className="lp-hero" aria-labelledby="hero-title">
        <div className="lp-wrap lp-hero-grid">
          <motion.div className="lp-intro" initial={reduced ? false : 'hidden'} animate="show"
            variants={{ show: { transition: { staggerChildren: .065 } } }}>
            <motion.p variants={appear} className="lp-network"><i aria-hidden="true" /> Pan-African startup network</motion.p>
            <motion.h1 id="hero-title" variants={appear}>Built in Africa.<br /><em>Launched here.</em></motion.h1>
            <motion.p variants={appear} className="lp-lead">Showcase your startup, compete in hackathons, and connect with investors backing African builders.</motion.p>
            <motion.div variants={appear} className="lp-actions">
              <Link className="lp-btn" to="/launchpad">Explore projects <ArrowUpRight size={17} /></Link>
              <Link className="lp-btn lp-btn-quiet" to="/signup">Join Launchpad <ArrowRight size={16} /></Link>
            </motion.div>
          </motion.div>
          <OrbitAtlas />
        </div>
      </section>
      <NetworkStats feed={feed} />
    </>
  );
}
