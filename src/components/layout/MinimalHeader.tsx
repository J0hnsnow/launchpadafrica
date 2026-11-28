import { Link } from 'react-router-dom';
import { ArrowUpRight, Moon, Sun, UserRound } from 'lucide-react';
import { BrandMark } from '@/components/landing/BrandMark';
import { useAuthStore } from '@/store/auth-store';
import { useAppStore } from '@/store/app-store';
import { NotificationsBell } from './NotificationsBell';

export function MinimalHeader() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { theme, toggleTheme } = useAppStore();

  return (
    <header className="lp-header">
      <div className="lp-wrap lp-bar">
        <Link to="/" aria-label="LaunchpadAFRICA home"><BrandMark /></Link>
        <nav className="lp-nav" aria-label="Main navigation">
          <Link to="/launchpad">Launchpad</Link>
          <Link to="/hackathons">Hackathons</Link>
          <Link to="/community">Community</Link>
          <Link to="/about">About</Link>
        </nav>
        <div className="lp-account">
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
        </div>
      </div>
    </header>
  );
}
