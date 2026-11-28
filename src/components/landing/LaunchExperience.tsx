import { useOutletContext } from 'react-router-dom';
import { FlightBackdrop } from './FlightBackdrop';
import { FlightHero } from './FlightHero';
import { HowItWorks } from './HowItWorks';
import { Features } from './Features';
import { LiveProof } from './LiveProof';
import { Audiences } from './Audiences';
import { Closing } from './Closing';
import { useLandingFeed } from './useLandingFeed';
import './flight.css';

export function LaunchExperience() {
  const { paused } = useOutletContext<{ paused: boolean }>();
  const feed = useLandingFeed();
  return (
    <>
      <div className="flight" data-paused={paused}>
        <FlightBackdrop paused={paused} />
        <FlightHero paused={paused} />
      </div>
      <div id="how-it-works"><HowItWorks /></div>
      <Features /><LiveProof feed={feed} /><Audiences /><Closing />
    </>
  );
}
