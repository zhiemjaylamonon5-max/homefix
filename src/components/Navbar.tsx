import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { PWAInstallButton } from './PWAInstallButton';
import { getInitials } from '../utils/avatar';

export function Navbar() {
  const { user, profile, signOut } = useAuth();
  const { showToast } = useToast();
  const { colorMode, toggleColorMode } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [profile?.avatar_url]);

  const handleSignOut = async () => {
    await signOut();
    setMobileOpen(false);
    showToast('You have been signed out.', 'info');
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/services', label: 'Services' },
    { to: '/technicians', label: 'Technicians' },
    { to: '/reviews', label: 'Reviews' },
    ...(user ? [{ to: '/dashboard', label: 'Dashboard' }] : []),
  ];

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <header className="sticky top-0 z-40 bg-[var(--hf-card)]/95 backdrop-blur-md border-b border-[var(--hf-border)] transition-colors">
      {/* Top Seasonal Accent Ribbon */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full"
        style={{ background: 'var(--hf-ribbon-gradient)' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-element Brand Identity */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-[var(--hf-text)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hf-accent)] rounded-md"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="28" height="28" rx="7" fill="var(--hf-accent)" />
            <path
              d="M7.5 13.75L14 8.25L20.5 13.75V19.75C20.5 20.3023 20.0523 20.75 19.5 20.75H8.5C7.94772 20.75 7.5 20.3023 7.5 19.75V13.75Z"
              stroke="white"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <path
              d="M11.75 20.75V15.5H16.25V20.75"
              stroke="#FFFFFF"
              strokeOpacity="0.85"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>
            Home<span className="text-[var(--hf-accent-text)]">Fix</span>
          </span>
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-7" aria-label="Primary navigation">
          {navLinks.map((link) => {
            const active = isActive(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`relative py-5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:text-[var(--hf-accent-text)] ${
                  active
                    ? 'text-[var(--hf-accent-text)] font-semibold'
                    : 'text-[var(--hf-text-secondary)] hover:text-[var(--hf-text)]'
                }`}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[var(--hf-accent)] rounded-full"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggle + Install + Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleColorMode}
            className="inline-flex items-center justify-center h-10 w-10 rounded-lg border border-[var(--hf-border)] bg-[var(--hf-bg-subtle)] text-[var(--hf-text)] hover:bg-[var(--hf-surface-muted)] transition-colors cursor-pointer shrink-0"
            aria-label={colorMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={colorMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {colorMode === 'dark' ? (
              <Sun className="h-4.5 w-4.5 text-[var(--hf-accent-gold)]" />
            ) : (
              <Moon className="h-4.5 w-4.5" />
            )}
          </button>

          <div className="hidden md:flex items-center gap-2.5">
            <PWAInstallButton compact />
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="hidden lg:inline-flex items-center gap-2 text-sm font-medium text-[var(--hf-text-secondary)] hover:text-[var(--hf-accent-text)] transition-colors whitespace-nowrap shrink-0 max-w-[180px]"
                >
                  <span className="h-7 w-7 rounded-full bg-[var(--hf-accent-soft)] border border-[var(--hf-accent-border)] overflow-hidden flex items-center justify-center shrink-0 text-[11px] font-bold text-[var(--hf-accent-text)]">
                    {profile?.avatar_url && !avatarError ? (
                      <img
                        src={profile.avatar_url}
                        alt={profile.full_name}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      getInitials(profile?.full_name)
                    )}
                  </span>
                  <span className="truncate">{profile?.full_name || 'Account'}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-4 py-2 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hf-accent)] focus-visible:ring-offset-2"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hf-accent)] focus-visible:ring-offset-2"
              >
                Sign In
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg text-[var(--hf-text)] hover:bg-[var(--hf-surface-muted)] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--hf-border)] bg-[var(--hf-card)] px-4 py-4 space-y-1.5 shadow-lg">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center min-h-[44px] px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive(link.to)
                  ? 'bg-[var(--hf-accent-soft)] text-[var(--hf-accent-text)] font-semibold'
                  : 'text-[var(--hf-text)] hover:bg-[var(--hf-bg-subtle)]'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-1">
            <PWAInstallButton onActionDone={() => setMobileOpen(false)} />
          </div>
          {user ? (
            <div className="pt-2 mt-2 border-t border-[var(--hf-border)] space-y-1.5">
              <Link
                to="/payments"
                onClick={() => setMobileOpen(false)}
                className="flex items-center min-h-[44px] px-3.5 py-2.5 rounded-lg text-sm font-medium text-[var(--hf-text)] hover:bg-[var(--hf-bg-subtle)]"
              >
                Payment Information
              </Link>
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="flex items-center min-h-[44px] px-3.5 py-2.5 rounded-lg text-sm font-medium text-[var(--hf-text)] hover:bg-[var(--hf-bg-subtle)]"
              >
                My Profile
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full text-left flex items-center min-h-[44px] px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#DC2626] dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="pt-3 mt-2 border-t border-[var(--hf-border)] flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="w-full flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold text-[var(--hf-accent-text)] border border-[var(--hf-accent-border)] bg-[var(--hf-accent-soft)] hover:opacity-90"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
