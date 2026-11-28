import { Eye, Handshake, Upload } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Reveal } from './Reveal';
import './platform.css';

const steps = [
  { title: 'Submit', icon: Upload, text: 'Create a startup profile. Tell people what you’re building, who it serves, and what you need next.' },
  { title: 'Get discovered', icon: Eye, text: 'Put your project on the launchpad. Investors can explore it, and other builders can follow your progress.' },
  { title: 'Get backed', icon: Handshake, text: 'Share your funding ask. Give interested investors a way to support your next milestone.' },
];

export function HowItWorks() {
  const reduced = useReducedMotion();
  return (
    <section className="lp-section" aria-labelledby="steps-title">
      <div className="lp-wrap">
        <Reveal><p className="lp-kicker">How it works</p><h2 className="lp-heading" id="steps-title">From idea to investment.</h2></Reveal>
        <ol className="lp-steps">
          {steps.map(({ title, icon: Icon, text }, i) => (
            <li key={title}>
              <Reveal delay={i * .07}>
                <div className="lp-step-track" aria-hidden="true">
                  <div className="lp-icon-tile"><Icon size={23} strokeWidth={1.6} /></div>
                  <span>0{i + 1}</span>
                  <motion.i initial={reduced ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }} transition={{ duration: reduced ? 0 : .65, delay: reduced ? 0 : .15 + i * .1 }} />
                </div>
                <h3>{title}</h3><p className="lp-copy">{text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
