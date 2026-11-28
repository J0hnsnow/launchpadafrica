import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, Moon, Pause, Play, Sun, UserRound } from 'lucide-react';
import { useFlightMedia } from '@/components/landing/useFlightMedia';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { BrandMark } from '@/components/landing/BrandMark';
import { useAuthStore } from '@/store/auth-store';
import { useAppStore } from '@/store/app-store';
import { NotificationsBell } from './NotificationsBell';

const homeLinks = [
  ['/launchpad', 'Launchpad'], ['/hackathons', 'Hackathons'],
  ['/community', 'Community'], ['/about', 'About'],
];

export function MinimalHeader({ paused, onToggleMotion }: { paused: boolean; onToggleMotion: () => void }) {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { theme, toggleTheme } = useAppStore();
  const top = useRef<HTMLSpanElement>(null);
  const [solid, setSolid] = useState(false);
  const reduced = useFlightMedia('(prefers-reduced-motion: reduce)');
  const motionLabel = paused ? 'Resume motion' : 'Pause motion';
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSolid(!entry.isIntersecting));
    if (top.current) observer.observe(top.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
    <span ref={top} className="lp-header-sentinel" aria-hidden="true" />
    <header className="lp-header" data-solid={solid}>
      <div className="lp-wrap lp-bar">
        <Link to="/" aria-label="LaunchpadAFRICA home"><BrandMark /></Link>
        <nav className="lp-nav" aria-label="Main navigation">
          {homeLinks.map(([path, label]) => <Link key={path} to={path}>{label}</Link>)}
        </nav>
        <div className="lp-account">
          {!reduced && <button className="lp-theme lp-motion" aria-label={motionLabel} aria-pressed={paused} onClick={onToggleMotion}>
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>}
          {isAuthenticated && user?.id && <NotificationsBell userId={Number(user.id)} userIdStr={user.id} />}
          <button type="button" className="lp-theme" onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          {isAuthenticated ? (
            <>
              <Link className="lp-login lp-profile" to="/profile" aria-label="Your profile">
                <UserRound size={16} /><span>{user?.name?.split(' ')[0] || 'Profile'}</span>
              </Link>
              <button className="lp-btn lp-btn-small" onClick={logout}>Log out</button>
            </>
          ) : (
            <>
              <Link className="lp-login" to="/login">Log in</Link>
              <Link className="lp-btn lp-btn-small" to="/signup">Get started <ArrowUpRight size={15} /></Link>
            </>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="lp-menu" aria-label="Open navigation"><Menu size={20} /></button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {!reduced && <DropdownMenuItem onSelect={onToggleMotion}>{motionLabel}</DropdownMenuItem>}
              {homeLinks.map(([path, label]) => (
                <DropdownMenuItem key={path} asChild><Link to={path}>{label}</Link></DropdownMenuItem>
              ))}
              {isAuthenticated
                ? <DropdownMenuItem asChild><Link to="/my-hackathon">My hackathons</Link></DropdownMenuItem>
                : <DropdownMenuItem asChild><Link to="/login">Log in</Link></DropdownMenuItem>}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
    </>
  );
}
