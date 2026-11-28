import { Suspense, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { MinimalHeader } from './MinimalHeader';
import { landingBrand } from '@/components/landing/brand';
import { useAppStore } from '@/store/app-store';
import '@/components/landing/landing.css';
import { AppSidebar } from './AppSidebar';
import { SidebarTopBar } from './SidebarTopBar';
import { MobileNav } from './MobileNav';

const isHome = (path: string) => path === '/' || path === '';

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
    <div className="min-h-screen bg-background">
      <div className="fixed inset-0 grid-pattern pointer-events-none opacity-50" />
      <div className="fixed left-0 top-0 bottom-0 w-56 z-40 hidden md:block">
        <AppSidebar />
      </div>
      <div className="md:pl-56 flex flex-col min-h-screen">
        <div className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b">
          <SidebarTopBar />
        </div>
        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6">
          <Suspense fallback={<p role="status" className="p-4 text-muted-foreground">Loading page…</p>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
