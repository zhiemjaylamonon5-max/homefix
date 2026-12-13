import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function DashboardRedirect() {
  const { user, profile, profileError, loading, refreshProfile } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="h-8 w-8 border-2 border-[var(--hf-accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!profile) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[var(--hf-text)]">
          Profile Not Loaded Yet
        </h1>
        <p className="text-sm text-[var(--hf-text-secondary)]">
          {profileError ||
            'Your account is signed in, but your profile record could not be loaded from Supabase yet.'}
        </p>
        <button
          type="button"
          onClick={() => refreshProfile()}
          className="px-5 py-2.5 text-sm font-semibold text-[var(--hf-accent-ink)] bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] rounded-lg cursor-pointer"
        >
          Retry Loading Profile
        </button>
      </div>
    );
  }

  if (profile.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }
  if (profile.role === 'technician') {
    return <Navigate to="/technician" replace />;
  }
  return <Navigate to="/customer" replace />;
}
