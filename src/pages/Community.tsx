import { useEffect, useRef } from 'react';
import { CommunityView } from '@/modules/community';

export default function Community() {
  const pageRef = useRef<HTMLDivElement>(null);

  // Some mobile keyboards shrink only the visual viewport, leaving fixed navigation underneath.
  useEffect(() => {
    const viewport = window.visualViewport;
    const shell = pageRef.current?.closest<HTMLElement>('.app-shell');
    if (!viewport || !shell) return;
    const syncInset = () => {
      const inset = viewport.scale === 1 ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) : 0;
      shell.style.setProperty('--community-keyboard-inset', `${inset}px`);
    };
    syncInset();
    viewport.addEventListener('resize', syncInset);
    viewport.addEventListener('scroll', syncInset);
    return () => {
      viewport.removeEventListener('resize', syncInset);
      viewport.removeEventListener('scroll', syncInset);
      shell.style.removeProperty('--community-keyboard-inset');
    };
  }, []);

  return <div ref={pageRef} className="community-page"><CommunityView /></div>;
}
