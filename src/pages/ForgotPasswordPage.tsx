import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError('Please enter your account email address.');
      return;
    }

    setLoading(true);
    const { error: resetErr } = await requestPasswordReset(email.trim());
    setLoading(false);

    if (resetErr) {
      setError(resetErr);
      return;
    }

    setSent(true);
    showToast('Password reset link sent! Check your email inbox.', 'success');
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 bg-[#F8FAFC]">
      <div className="w-full max-w-4xl rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
        {/* Brand Side Panel */}
        <div className="lg:col-span-5 bg-[#0F291E] text-white p-8 lg:p-10 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-300">
              Account Recovery
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold leading-snug">
              Reset your HomeFix password.
            </h2>
            <p className="mt-3 text-sm text-emerald-100/80 leading-relaxed">
              Enter the email linked to your customer, technician, or administrator account and we
              will send a secure recovery link.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-xs text-emerald-100/90">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>One-click recovery link sent to your inbox</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Keep your bookings and history intact</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Choose a new password right away</span>
            </li>
          </ul>
        </div>

        {/* Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] hover:text-[#15803D] mb-6"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>

          <div className="mb-6">
            <div className="h-10 w-10 rounded-xl bg-[#F0FDF4] text-[#15803D] flex items-center justify-center mb-3">
              <KeyRound className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#111827]">Forgot Password?</h1>
            <p className="mt-1 text-sm text-[#4B5563]">
              We&apos;ll email you a link to set a new password.
            </p>
          </div>

          {sent ? (
            <div className="rounded-2xl border border-emerald-200 bg-[#F0FDF4] p-6 space-y-3">
              <CheckCircle2 className="h-9 w-9 text-[#15803D]" />
              <h2 className="font-display text-lg font-bold text-[#111827]">
                Check Your Email Inbox
              </h2>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                If an account exists for <span className="font-semibold text-[#111827]">{email}</span>,
                we sent a password reset link. Check your spam folder if you don&apos;t see it within
                a minute.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl transition-colors"
                >
                  Return to Sign In
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setError(null);
                  }}
                  className="px-4 py-2.5 text-sm font-semibold text-[#374151] border border-slate-300 bg-white hover:bg-[#F8FAFC] rounded-xl transition-colors cursor-pointer"
                >
                  Try another email
                </button>
              </div>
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
                    htmlFor="forgot-email"
                    className="block text-xs font-semibold text-[#374151] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full px-4 py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
