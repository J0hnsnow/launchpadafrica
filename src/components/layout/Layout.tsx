import { Suspense, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { MinimalHeader } from './MinimalHeader';
import { AMBIENT_ENABLED, landingBrand } from '@/components/landing/brand';
import { useAppStore } from '@/store/app-store';
import '@/components/landing/landing.css';
import { AppSidebar } from './AppSidebar';
import { SidebarTopBar } from './SidebarTopBar';
import { MobileNav } from './MobileNav';

const isHome = (path: string) => path === '/' || path === '';

function AmbientSky({ theme }: { theme: Parameters<typeof landingBrand>[0] }) {
  const skyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sky = skyRef.current;
    if (!sky) return;

    const motion = window.matchMedia(
      '(min-width: 768px) and (prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (not (any-pointer: coarse))',
    );
    let frame: number | null = null;
    let x = 0;
    let y = 0;

    const paintCursor = () => {
      frame = null;
      sky.style.setProperty('--mx', `${x}px`);
      sky.style.setProperty('--my', `${y}px`);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      x = event.clientX;
      y = event.clientY;
      if (frame === null) frame = requestAnimationFrame(paintCursor);
    };
    const stopTracking = () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    };
    const syncMotion = () => {
      sky.dataset.paused = String(document.hidden);
      sky.toggleAttribute('data-motion', motion.matches);
      if (motion.matches && !document.hidden) {
        window.addEventListener('pointermove', onPointerMove, { passive: true });
      } else {
        stopTracking();
      }
    };
    syncMotion();
    motion.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', syncMotion);
    return () => {
      stopTracking();
      motion.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', syncMotion);
    };
  }, []);

  if (!AMBIENT_ENABLED) return null;

  return (
    <div ref={skyRef} aria-hidden="true" className="app-atmosphere" style={landingBrand(theme)}>
      <span className="app-sky-cursor" />
      <span className="app-dust app-dust-far" />
      <span className="app-dust app-dust-mid" />
      <span className="app-dust app-dust-near" />
    </div>
  );
}

export function Layout() {
  const location = useLocation();
  const onHome = isHome(location.pathname);
  const theme = useAppStore(state => state.theme);
  const [paused, setPaused] = useState(false);

  if (onHome) {
    return (
      <div className="lp-shell" style={landingBrand(theme)}>
        <a className="lp-skip" href="#landing-main">Skip to content</a>
        <MinimalHeader paused={paused} onToggleMotion={() => setPaused(value => !value)} />
        <main id="landing-main" tabIndex={-1}>
          <Outlet context={{ paused }} />
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell min-h-screen">
      <AmbientSky theme={theme} />
      <div className="fixed left-0 top-0 bottom-0 w-56 z-40 hidden md:block">
        <AppSidebar />
      </div>
      <div className="md:pl-56 flex flex-col min-h-screen">
        <div className="app-topbar sticky top-0 z-30 bg-background/95 backdrop-blur border-b">
          <SidebarTopBar />
        </div>
        <main className="app-main flex-1 p-4 md:p-6 pb-20 md:pb-6">
          <Suspense fallback={<p role="status" className="p-4 text-muted-foreground">Loading page…</p>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
