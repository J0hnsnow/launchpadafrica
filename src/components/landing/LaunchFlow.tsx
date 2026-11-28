import { useEffect, useId, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { Eye, Handshake, Send } from 'lucide-react';

const steps = [
  { name: 'Submit', icon: Send, detail: 'Put your startup and its funding ask on the map.' },
  { name: 'Get discovered', icon: Eye, detail: 'Let builders and investors find your project.' },
  { name: 'Get backed', icon: Handshake, detail: 'Give investors a way to fund your next milestone.' },
];
const circuit = 'M145 100C266 32 450 64 474 188S352 385 195 321 40 160 145 100Z';

export function LaunchFlow({ moving }: { moving: boolean }) {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(false);
  const section = useRef<HTMLElement>(null);
  const visible = useInView(section, { amount: .32 });
  const playing = moving && visible;
  const id = useId().replace(/:/g, '');
  useEffect(() => {
    if (!playing || selected) return;
    const cycle = window.setInterval(() => setStep(n => (n + 1) % steps.length), 3600);
    return () => window.clearInterval(cycle);
  }, [playing, selected]);

  return (
    <section ref={section} id="how-it-works" className="flight-screen flight-chapter" aria-labelledby="flow-heading" tabIndex={-1}>
      <div className="lp-wrap flight-flow-layout">
        <div className="flight-chapter-copy">
          <h2 id="flow-heading">From idea<br />to <em>backing.</em></h2>
          <p id="flow-detail">{steps[step].detail}</p>
        </div>
        <div className="flow-map" data-playing={playing} role="group" aria-label="How it works">
          <svg viewBox="0 0 600 425" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id={id + 'track'} x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
                <stop stopColor="var(--lp-land)" /><stop offset="1" stopColor="var(--lp-violet)" />
              </linearGradient>
              <radialGradient id={id + 'core'} cx=".32" cy=".22" r=".8">
                <stop stopColor="var(--lp-land)" /><stop offset=".4" stopColor="var(--lp-ocean)" />
                <stop offset=".87" stopColor="var(--lp-ocean)" /><stop offset="1" stopColor="var(--lp-violet)" />
              </radialGradient>
            </defs>
            <g stroke="var(--lp-highlight)" opacity=".17" strokeWidth=".8">
              <ellipse cx="292" cy="207" rx="207" ry="119" transform="rotate(14 292 207)" strokeDasharray="2 7" />
              <ellipse cx="292" cy="207" rx="195" ry="144" transform="rotate(-14 292 207)" />
              <path d="M72 207h439M292 62v289" strokeDasharray="2 8" />
            </g>
            <path d={circuit} stroke={'url(#' + id + 'track)'} strokeWidth="6" opacity=".11" />
            <path d={circuit} stroke={'url(#' + id + 'track)'} strokeWidth="1.8" opacity=".8" />
            <path d={circuit} pathLength="100" className="flow-pulse" stroke="var(--lp-land)" strokeWidth="3" strokeLinecap="round" strokeDasharray="3 97" />
            <circle cx="293" cy="204" r="40" fill={'url(#' + id + 'core)'} />
            <ellipse cx="293" cy="205" rx="63" ry="12" transform="rotate(-27 293 205)" stroke="var(--lp-land)" strokeWidth="1.5" />
          </svg>
          {steps.map(({ name, icon: Icon }, i) => (
            <button key={name} type="button" className={'flow-stop flow-stop-' + i} aria-pressed={step === i}
              aria-describedby={step === i ? 'flow-detail' : undefined}
              onClick={() => { setSelected(true); setStep(i); }}>
              <span className="flow-node"><Icon size={22} strokeWidth={1.55} /></span>
              <span className="flow-name">{name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
