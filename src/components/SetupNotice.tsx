import { AlertCircle } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';

export function SetupNotice() {
  if (isSupabaseConfigured) return null;

  return (
    <div className="relative z-20 bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
        <p className="text-sm text-[var(--hf-text)]">
          <span className="font-semibold">Supabase connection pending:</span> Add your{' '}
          <code className="px-1.5 py-0.5 bg-[var(--hf-card)] border border-amber-200 dark:border-amber-700 rounded text-xs">
            VITE_SUPABASE_URL
          </code>{' '}
          and{' '}
          <code className="px-1.5 py-0.5 bg-[var(--hf-card)] border border-amber-200 dark:border-amber-700 rounded text-xs">
            VITE_SUPABASE_ANON_KEY
          </code>{' '}
          environment variables so HomeFix loads live data from your Supabase project.
        </p>
      </div>
    </div>
  );
}
