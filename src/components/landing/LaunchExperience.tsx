import { useOutletContext } from 'react-router-dom';
import { useRef } from 'react';
import { useScroll } from 'framer-motion';
import { FlightBackdrop } from './FlightBackdrop';
import { FlightHero } from './FlightHero';
import { LaunchFlow } from './LaunchFlow';
import { ProductDeck } from './ProductDeck';
import { NetworkProof } from './NetworkProof';
import { FlightInvitation } from './FlightInvitation';
import { useFlightMedia } from './useFlightMedia';
import './flight.css';
import './chapters.css';

export function LaunchExperience() {
  const { paused } = useOutletContext<{ paused: boolean }>();
  const journey = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: journey, offset: ['start start', 'end end'] });
  const reduced = useFlightMedia('(prefers-reduced-motion: reduce)');
  const fine = useFlightMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)');
  const moving = !paused && !reduced;
  return (
    <div ref={journey} className="flight" data-paused={!moving}>
      <FlightBackdrop paused={paused} reduced={reduced} progress={scrollYProgress} />
      <FlightHero paused={!moving} />
      <LaunchFlow moving={moving} />
      <ProductDeck interactive={fine && moving} />
      <NetworkProof moving={moving} />
      <FlightInvitation paused={!moving} />
    </div>
  );
}
