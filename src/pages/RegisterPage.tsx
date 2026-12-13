import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function RegisterPage() {
  const { signUp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState<'customer' | 'technician'>('customer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [serviceArea, setServiceArea] = useState('');
  const [bio, setBio] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const { error: signUpError, needsConfirmation } = await signUp({
      email: email.trim(),
      password,
      fullName: fullName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      role,
      serviceArea: serviceArea.trim() || 'General / Nationwide',
      bio: bio.trim() || 'Experienced HomeFix repair specialist.',
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError);
      return;
    }

    if (needsConfirmation) {
      setPendingConfirm(true);
      showToast('Account created! Please check your email to confirm your address.', 'info');
    } else {
      showToast('Welcome to HomeFix! Your account is ready.', 'success');
      navigate('/dashboard', { replace: true });
    }
  };

  return (
    <div className="min-h-[84vh] flex items-center justify-center px-4 py-12 bg-[var(--hf-bg-subtle)]">
      <div className="w-full max-w-5xl rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
        {/* Brand Side Panel */}
        <div className="lg:col-span-4 bg-[var(--hf-hero-deep)] text-white p-8 lg:p-10 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/75">
              Join HomeFix
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold leading-snug">
              Built for homeowners and skilled trades.
            </h2>
            <p className="mt-3 text-sm text-white/80 leading-relaxed">
              Choose Customer to book transparent repairs, or Technician to list services and set
              your own custom rates.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-xs text-white/90">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-white/85 shrink-0 mt-0.5" />
              <span>Customers: instant booking &amp; status updates</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-white/85 shrink-0 mt-0.5" />
              <span>Technicians: manage services &amp; availability</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-white/85 shrink-0 mt-0.5" />
              <span>Protected accounts with verified records</span>
            </li>
          </ul>
        </div>

        {/* Form Panel */}
        <div className="lg:col-span-8 p-8 sm:p-10">
          <div className="mb-6">
            <div className="h-10 w-10 rounded-xl bg-[var(--hf-accent-soft)] text-[var(--hf-accent-text)] flex items-center justify-center mb-3">
              <UserPlus className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[var(--hf-text)]">
              Create a HomeFix Account
            </h1>
            <p className="mt-1 text-sm text-[var(--hf-text-secondary)]">
              Choose whether you want to book home repairs or offer services as a technician.
            </p>
          </div>

          {pendingConfirm ? (
            <div className="rounded-2xl border border-[var(--hf-accent-border)] bg-[var(--hf-accent-soft)] p-6 text-center space-y-3">
              <CheckCircle2 className="h-10 w-10 text-[var(--hf-accent-text)] mx-auto" />
              <h2 className="font-display text-lg font-bold text-[var(--hf-text)]">
                Confirm Your Email Address
              </h2>
              <p className="text-sm text-[var(--hf-text-secondary)]">
                We sent a verification link to <span className="font-semibold">{email}</span>. Click
                the link in your inbox, then sign in.
              </p>
              <Link
                to="/login"
                className="inline-block px-5 py-2.5 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-xl"
              >
                Go to Sign In
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-5 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-3.5 flex items-start gap-2.5 text-sm text-[#DC2626] dark:text-red-300">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <span className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1.5">
                    Account Type *
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--hf-surface-muted)] rounded-xl border border-[var(--hf-border)]">
                    <button
                      type="button"
                      onClick={() => setRole('customer')}
                      className={`py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                        role === 'customer'
                          ? 'bg-[var(--hf-accent)] text-[var(--hf-accent-ink)] shadow-xs'
                          : 'text-[var(--hf-text-secondary)] hover:bg-[var(--hf-card)] hover:text-[var(--hf-text)]'
                      }`}
                    >
                      Customer
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('technician')}
                      className={`py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                        role === 'technician'
                          ? 'bg-[var(--hf-accent)] text-[var(--hf-accent-ink)] shadow-xs'
                          : 'text-[var(--hf-text-secondary)] hover:bg-[var(--hf-card)] hover:text-[var(--hf-text)]'
                      }`}
                    >
                      Technician
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 555 010 2030"
                      className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="City, Street, Unit"
                    className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)]"
                  />
                </div>

                {role === 'technician' && (
                  <div className="space-y-4 pt-3 border-t border-[var(--hf-border)]">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1">
                        Service Area
                      </label>
                      <input
                        type="text"
                        value={serviceArea}
                        onChange={(e) => setServiceArea(e.target.value)}
                        placeholder="e.g., Metro Area / Nationwide"
                        className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1">
                        Short Professional Bio
                      </label>
                      <textarea
                        rows={2}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Describe your specialties and repair experience..."
                        className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)]"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1">
                      Password *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--hf-text-secondary)] mb-1">
                      Confirm Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full px-3.5 py-2.5 bg-[var(--hf-card)] border border-[var(--hf-input-border)] text-[var(--hf-text)] placeholder-[var(--hf-text-muted)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--hf-accent)]/25 focus:border-[var(--hf-accent)]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full px-4 py-3 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-[var(--hf-text-secondary)]">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-[var(--hf-accent-text)] hover:opacity-85">
                  Sign In
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
