import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useAppStore } from '@/store/app-store';
import type { MotionValue } from 'framer-motion';
import { atlasPalette, type AtlasPalette } from './brand';
import { StaticWorld } from './StaticWorld';
import { useFlightMedia } from './useFlightMedia';

const FlightScene = lazy(() => import('./FlightScene'));
let warned = false;

class SceneBoundary extends Component<{ children: ReactNode; onUnavailable: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onUnavailable(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function FlightBackdrop({ paused, reduced, progress }: { paused: boolean; reduced: boolean; progress: MotionValue<number> }) {
  const host = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0, active: false });
  const theme = useAppStore(state => state.theme);
  const small = useFlightMedia('(max-width: 767px)');
  const fine = useFlightMedia('(hover: hover) and (pointer: fine)');
  const [palette, setPalette] = useState<AtlasPalette>();
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(!document.hidden);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const showScene = !reduced && !failed;
  const onReady = useCallback(() => setReady(true), []);
  const onUnavailable = useCallback(() => {
    if (!warned) {
      warned = true;
      console.warn('LaunchpadAFRICA: WebGL unavailable. Showing the static scene.');
    }
    setFailed(true);
  }, []);

  useEffect(() => {
    if (reduced || failed || !host.current) return;
    if (!window.WebGL2RenderingContext) { onUnavailable(); return; }
    try {
      setPalette(atlasPalette(host.current));
    } catch {
      onUnavailable();
    }
  }, [theme, reduced, failed, onUnavailable]);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (host.current) observer.observe(host.current);
    const onVisibility = () => setForeground(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
  useEffect(() => {
    const glow = cursor.current;
    if (!fine || small || reduced || paused || !visible || !foreground || !glow) return;
    function track(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      pointer.current.x = event.clientX / window.innerWidth * 2 - 1;
      pointer.current.y = 1 - event.clientY / window.innerHeight * 2;
      pointer.current.active = true;
      if (glow) {
        glow.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0)';
        glow.style.opacity = '1';
      }
    }
    function clear() {
      pointer.current.active = false;
      if (glow) glow.style.opacity = '0';
    }
    window.addEventListener('pointermove', track, { passive: true });
    document.documentElement.addEventListener('pointerleave', clear);
    window.addEventListener('blur', clear);
    return () => {
      clear();
      window.removeEventListener('pointermove', track);
      document.documentElement.removeEventListener('pointerleave', clear);
      window.removeEventListener('blur', clear);
    };
  }, [fine, small, reduced, paused, visible, foreground]);

  return (
    <div ref={host} className="flight-backdrop" aria-hidden="true">
      <div className="flight-sky" />
      {(!showScene || !ready) && <StaticWorld />}
      {showScene && palette && (
        <SceneBoundary onUnavailable={onUnavailable}>
          <Suspense fallback={null}>
            <FlightScene palette={palette} small={small} pointer={pointer} progress={progress} active={visible && foreground && !paused}
              onReady={onReady} onUnavailable={onUnavailable} />
          </Suspense>
        </SceneBoundary>
      )}
      <div className="flight-cursor" ref={cursor} />
    </div>
  );
}
