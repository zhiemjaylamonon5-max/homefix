import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PWAInstallButton } from './PWAInstallButton';
import { getInitials } from '../utils/avatar';

export function Navbar() {
  const { user, profile, signOut } = useAuth();
  const { showToast } = useToast();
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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-element Brand Identity */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-[#111827] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded-md"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="28" height="28" rx="7" fill="#15803D" />
            <path
              d="M7.5 13.75L14 8.25L20.5 13.75V19.75C20.5 20.3023 20.0523 20.75 19.5 20.75H8.5C7.94772 20.75 7.5 20.3023 7.5 19.75V13.75Z"
              stroke="white"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <path
              d="M11.75 20.75V15.5H16.25V20.75"
              stroke="#DCFCE7"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>
            Home<span className="text-[#15803D]">Fix</span>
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
                className={`relative py-5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:text-[#15803D] ${
                  active ? 'text-[#15803D]' : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#15803D] rounded-full"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Install + primary action on desktop + mobile toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden md:flex items-center gap-2.5">
            <PWAInstallButton compact />
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="hidden lg:inline-flex items-center gap-2 text-sm font-medium text-[#374151] hover:text-[#15803D] transition-colors whitespace-nowrap shrink-0 max-w-[180px]"
                >
                  <span className="h-7 w-7 rounded-full bg-[#F0FDF4] border border-emerald-200 overflow-hidden flex items-center justify-center shrink-0 text-[11px] font-bold text-[#15803D]">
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
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
              >
                Sign In
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg text-[#111827] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1.5 shadow-lg">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center min-h-[44px] px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive(link.to)
                  ? 'bg-[#F0FDF4] text-[#15803D] font-semibold'
                  : 'text-[#111827] hover:bg-[#F8FAFC]'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-1">
            <PWAInstallButton onActionDone={() => setMobileOpen(false)} />
          </div>
          {user ? (
            <div className="pt-2 mt-2 border-t border-slate-200 space-y-1.5">
              <Link
                to="/payments"
                onClick={() => setMobileOpen(false)}
                className="flex items-center min-h-[44px] px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#111827] hover:bg-[#F8FAFC]"
              >
                Payment Information
              </Link>
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="flex items-center min-h-[44px] px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#111827] hover:bg-[#F8FAFC]"
              >
                My Profile
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full text-left flex items-center min-h-[44px] px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#DC2626] hover:bg-red-50 cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="pt-3 mt-2 border-t border-slate-200 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="w-full flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold text-[#15803D] border border-[#15803D] hover:bg-[#F0FDF4]"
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
