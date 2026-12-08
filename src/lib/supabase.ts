import { createClient } from '@supabase/supabase-js';

const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

let normalizedUrl: string | undefined;
if (rawSupabaseUrl) {
  try {
    normalizedUrl = new URL(rawSupabaseUrl).origin;
  } catch {
    normalizedUrl = undefined;
  }
}

export const isSupabaseConfigured = Boolean(
  normalizedUrl &&
    supabaseAnonKey &&
    normalizedUrl.startsWith('http') &&
    !normalizedUrl.includes('YOUR_PROJECT_ID') &&
    !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY')
);

const safeUrl = isSupabaseConfigured ? normalizedUrl! : 'https://placeholder.supabase.co';
const safeAnonKey = isSupabaseConfigured ? supabaseAnonKey! : 'placeholder-anon-key';

export const supabase = createClient(safeUrl, safeAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
