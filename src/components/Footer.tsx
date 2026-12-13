import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { formatLocationLabel } from '../data/worldLocations';

export function Footer() {
  const { location, seasonState, setLocationModalOpen } = useTheme();

  return (
    <footer className="relative z-10 bg-[var(--hf-bg-subtle)] border-t border-[var(--hf-border)] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-[var(--hf-text)]"
            >
              <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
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
            <p className="mt-2.5 text-sm font-semibold text-[var(--hf-accent-text)]">
              Your home, our priority.
            </p>
            <p className="mt-3 text-sm text-[var(--hf-text-secondary)] max-w-sm leading-relaxed">
              Connecting homeowners with trusted repair and maintenance professionals for plumbing,
              electrical, carpentry, air conditioning, painting, and home cleaning.
            </p>

            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--hf-border)] bg-[var(--hf-card)] hover:border-[var(--hf-accent)] text-xs text-[var(--hf-text-secondary)] hover:text-[var(--hf-text)] transition-colors cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5 text-[var(--hf-accent-text)] shrink-0" />
              <span className="font-medium">{formatLocationLabel(location)}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--hf-accent-text)] font-semibold">
                {seasonState.meta.label}
              </span>
            </button>
          </div>

          <div className="md:col-span-3 md:col-start-7">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--hf-text)] mb-4">
              Marketplace
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--hf-text-secondary)]">
              <li>
                <Link to="/services" className="hover:text-[var(--hf-accent-text)] transition-colors">
                  Browse Services
                </Link>
              </li>
              <li>
                <Link
                  to="/technicians"
                  className="hover:text-[var(--hf-accent-text)] transition-colors"
                >
                  Find Technicians
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="hover:text-[var(--hf-accent-text)] transition-colors">
                  Customer Reviews
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--hf-text)] mb-4">
              Account &amp; Workspace
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--hf-text-secondary)]">
              <li>
                <Link to="/login" className="hover:text-[var(--hf-accent-text)] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[var(--hf-accent-text)] transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="hover:text-[var(--hf-accent-text)] transition-colors"
                >
                  My Dashboard
                </Link>
              </li>
              <li>
                <Link to="/payments" className="hover:text-[var(--hf-accent-text)] transition-colors">
                  Payment Information
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[var(--hf-border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--hf-text-muted)]">
          <p>&copy; {new Date().getFullYear()} HomeFix. All rights reserved.</p>
          <p>Home Repair and Maintenance Booking System</p>
        </div>
      </div>
    </footer>
  );
}
