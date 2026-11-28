import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Crosshair, Pause, Play } from 'lucide-react';
import { useAppStore } from '@/store/app-store';
import { atlasPalette, type AtlasPalette } from './orbitModel';
import { OrbitPoster } from './OrbitPoster';

const OrbitScene = lazy(() => import('./OrbitScene'));
const stars = Array.from({ length: 150 }, (_, i) => ({
  x: ((i * 47.71 + i * i * 13.13) % 630),
  y: ((i * 25.173 + i * i * 21.19) % 490),
  r: i % 7 === 0 ? 1.15 : .68,
}));

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function OrbitAtlas() {
  const frame = useRef<HTMLDivElement>(null);
  const theme = useAppStore(state => state.theme);
  const [palette, setPalette] = useState<AtlasPalette>();
  const [eligible, setEligible] = useState(false);
  const [visible, setVisible] = useState(false);
  const [visited, setVisited] = useState(false);
  const [foreground, setForeground] = useState(!document.hidden);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onLost = useCallback(() => { setFailed(true); setReady(false); }, []);

  useEffect(() => {
    if (frame.current) setPalette(atlasPalette(frame.current));
  }, [theme]);
  useEffect(() => {
    const media = matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)');
    const update = () => {
      setEligible(media.matches);
      if (!media.matches) setReady(false);
    };
    const visibility = () => setForeground(!document.hidden);
    update();
    media.addEventListener('change', update);
    document.addEventListener('visibilitychange', visibility);
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setVisited(true);
    });
    if (frame.current) observer.observe(frame.current);
    return () => {
      media.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', visibility);
      observer.disconnect();
    };
  }, []);

  return (
    <figure className="lp-atlas">
      <div className="lp-space" ref={frame} role="img"
        aria-label="A dotted globe centered on Africa. Orbital arcs connect Lagos, Nairobi and Cape Town.">
        <svg className="lp-stars" viewBox="0 0 630 490" aria-hidden="true">
          {stars.map(({ x, y, r }, i) => <circle key={i} cx={x} cy={y} r={r} opacity={.25 + (i % 5) * .13} />)}
          <path d="M54 113h8m-4-4v8M548 87h8m-4-4v8M568 342h8m-4-4v8M108 390h8m-4-4v8" fill="none" stroke="currentColor" opacity=".5" />
        </svg>
        <div className="lp-plate" aria-hidden="true"><i /><i /><i /><i /></div>
        {palette && !ready && <OrbitPoster palette={palette} />}
        {palette && eligible && visited && !failed && (
          <div className="lp-webgl" style={{ opacity: ready ? 1 : 0 }}>
            <SceneBoundary onError={onLost}>
              <Suspense fallback={null}>
                <OrbitScene palette={palette} active={visible && foreground && !paused} onReady={onReady} onLost={onLost} />
              </Suspense>
            </SceneBoundary>
          </div>
        )}
      </div>
      <figcaption className="lp-caption">
        <span><Crosshair size={13} /> Africa <b>/</b> Orbital view</span>
        {eligible && ready && <button type="button" onClick={() => setPaused(p => !p)}
          aria-label={paused ? 'Resume globe rotation' : 'Pause globe rotation'} aria-pressed={paused}>
          {paused ? <Play size={12} /> : <Pause size={12} />}
        </button>}
      </figcaption>
    </figure>
  );
}
