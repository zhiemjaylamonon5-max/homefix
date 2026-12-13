import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LockKeyhole, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function ResetPasswordPage() {
  const { user, loading: authLoading, isPasswordRecovery, updatePassword } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const hashParams = new URLSearchParams(location.hash.replace(/^#/, ''));
    const linkError =
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error');
    if (linkError) {
      setError(linkError.replace(/\+/g, ' '));
    }
  }, [location.search, location.hash]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSaving(true);
    const { error: updateErr } = await updatePassword(password);
    setSaving(false);

    if (updateErr) {
      setError(updateErr);
      return;
    }

    setUpdated(true);
    showToast('Your password has been updated!', 'success');
  };

  const canReset = Boolean(user || isPasswordRecovery);

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 bg-[#F8FAFC]">
      <div className="w-full max-w-4xl rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
        {/* Brand Side Panel */}
        <div className="lg:col-span-5 bg-[#0F291E] text-white p-8 lg:p-10 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-300">
              Account Security
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold leading-snug">
              Choose a strong new password.
            </h2>
            <p className="mt-3 text-sm text-emerald-100/80 leading-relaxed">
              Set a new password for your HomeFix account to get back to your bookings and
              workspace.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-xs text-emerald-100/90">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Minimum 6 characters required</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Takes effect immediately across all devices</span>
            </li>
          </ul>
        </div>

        {/* Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10">
          <div className="mb-6">
            <div className="h-10 w-10 rounded-xl bg-[#F0FDF4] text-[#15803D] flex items-center justify-center mb-3">
              <LockKeyhole className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#111827]">Set New Password</h1>
            <p className="mt-1 text-sm text-[#4B5563]">
              Enter and confirm your new HomeFix password below.
            </p>
          </div>

          {authLoading ? (
            <div className="py-10 flex flex-col items-center justify-center gap-3 text-sm text-[#4B5563]">
              <div className="h-8 w-8 border-2 border-[#15803D] border-t-transparent rounded-full animate-spin" />
              <span>Verifying your reset link...</span>
            </div>
          ) : updated ? (
            <div className="rounded-2xl border border-emerald-200 bg-[#F0FDF4] p-6 space-y-3">
              <CheckCircle2 className="h-9 w-9 text-[#15803D]" />
              <h2 className="font-display text-lg font-bold text-[#111827]">Password Updated</h2>
              <p className="text-sm text-[#4B5563]">
                Your password has been saved. You can continue straight to your dashboard.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard', { replace: true })}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl transition-colors cursor-pointer"
                >
                  Go to Dashboard
                </button>
                <Link
                  to="/login"
                  className="px-4 py-2.5 text-sm font-semibold text-[#374151] border border-slate-300 bg-white hover:bg-[#F8FAFC] rounded-xl transition-colors"
                >
                  Back to Sign In
                </Link>
              </div>
            </div>
          ) : !canReset ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-2.5 text-sm text-[#DC2626]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  {error ||
                    'This password reset link is invalid or has expired. Please request a new reset link.'}
                </span>
              </div>
              <Link
                to="/forgot-password"
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl transition-colors"
              >
                Request New Reset Link
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3.5 flex items-start gap-2.5 text-sm text-[#DC2626]">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="reset-password"
                    className="block text-xs font-semibold text-[#374151] mb-1.5"
                  >
                    New Password *
                  </label>
                  <input
                    id="reset-password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reset-confirm-password"
                    className="block text-xs font-semibold text-[#374151] mb-1.5"
                  >
                    Confirm New Password *
                  </label>
                  <input
                    id="reset-confirm-password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full px-4 py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Updating Password...' : 'Update Password'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
