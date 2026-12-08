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
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-[#F3F4F6]">
      <div className="w-full max-w-lg bg-white rounded-xl border border-gray-200 p-8">
        <div className="text-center mb-6">
          <div className="h-11 w-11 rounded-lg bg-[#F0FDF4] text-[#15803D] flex items-center justify-center mx-auto mb-3">
            <UserPlus className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#1F2937]">Create a HomeFix Account</h1>
          <p className="mt-1 text-sm text-gray-600">
            Choose whether you want to book home repairs or offer services as a technician.
          </p>
        </div>

        {pendingConfirm ? (
          <div className="rounded-xl border border-green-200 bg-[#F0FDF4] p-6 text-center space-y-3">
            <CheckCircle2 className="h-10 w-10 text-[#15803D] mx-auto" />
            <h2 className="font-display text-lg font-semibold text-[#1F2937]">
              Confirm Your Email Address
            </h2>
            <p className="text-sm text-gray-600">
              We sent a verification link to <span className="font-semibold">{email}</span>. Click
              the link in your inbox, then sign in.
            </p>
            <Link
              to="/login"
              className="inline-block px-5 py-2.5 text-sm font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-lg"
            >
              Go to Sign In
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 flex items-start gap-2.5 text-sm text-[#DC2626]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Role Selector */}
              <div>
                <span className="block text-xs font-medium text-[#1F2937] mb-1.5">
                  Account Type *
                </span>
                <div className="grid grid-cols-2 gap-2 p-1 bg-[#F3F4F6] rounded-lg border border-gray-200">
                  <button
                    type="button"
                    onClick={() => setRole('customer')}
                    className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                      role === 'customer'
                        ? 'bg-[#15803D] text-white'
                        : 'text-[#1F2937] hover:bg-white'
                    }`}
                  >
                    Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('technician')}
                    className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                      role === 'technician'
                        ? 'bg-[#15803D] text-white'
                        : 'text-[#1F2937] hover:bg-white'
                    }`}
                  >
                    Technician
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#1F2937] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1F2937] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555 010 2030"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1">
                  Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="City, Street, Unit"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                />
              </div>

              {role === 'technician' && (
                <div className="space-y-4 pt-2 border-t border-gray-200">
                  <div>
                    <label className="block text-xs font-medium text-[#1F2937] mb-1">
                      Service Area
                    </label>
                    <input
                      type="text"
                      value={serviceArea}
                      onChange={(e) => setServiceArea(e.target.value)}
                      placeholder="e.g., Metro Area / Nationwide"
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1F2937] mb-1">
                      Short Professional Bio
                    </label>
                    <textarea
                      rows={2}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Describe your specialties and repair experience..."
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#1F2937] mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1F2937] mb-1">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#15803D] hover:text-[#166534]">
                Sign In
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
