import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const { signIn } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    const { error: signInError } = await signIn(email.trim(), password);
    setLoading(false);

    if (signInError) {
      setError(signInError);
      return;
    }

    showToast('Welcome back to HomeFix!', 'success');
    navigate(from, { replace: true });
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 bg-[var(--hf-bg-subtle)]">
      <div className="w-full max-w-4xl rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
        {/* Brand Side Panel */}
        <div className="lg:col-span-5 bg-[var(--hf-hero-deep)] text-white p-8 lg:p-10 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/75">
              HomeFix Portal
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold leading-snug">
              Your home, our priority.
            </h2>
            <p className="mt-3 text-sm text-white/80 leading-relaxed">
              Sign in to manage scheduled repair visits, review itemized invoices, or handle
              incoming customer requests.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-xs text-white/90">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-white/85 shrink-0 mt-0.5" />
              <span>Track bookings from Pending to Completed</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-white/85 shrink-0 mt-0.5" />
              <span>Transparent itemized pricing &amp; receipts</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-white/85 shrink-0 mt-0.5" />
              <span>Verified homeowner reviews after service</span>
            </li>
          </ul>
        </div>

        {/* Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10">
          <div className="mb-6">
            <div className="h-10 w-10 rounded-xl bg-[var(--hf-accent-soft)] text-[var(--hf-accent-text)] flex items-center justify-center mb-3">
              <LogIn className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[var(--hf-text)]">
              Sign In to HomeFix
            </h1>
            <p className="mt-1 text-sm text-[var(--hf-text-secondary)]">
              Access your customer, technician, or administrator workspace.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-3.5 flex items-start gap-2.5 text-sm text-[#DC2626] dark:text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[var(--hf-text-secondary)]"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[var(--hf-accent-text)] hover:opacity-85"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--hf-text-secondary)]">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-[var(--hf-accent-text)] hover:opacity-85">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
