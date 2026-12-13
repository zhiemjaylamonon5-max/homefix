import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Profile, Technician, UserRole } from '../types/database';

interface SignUpPayload {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  address?: string;
  role: 'customer' | 'technician';
  serviceArea?: string;
  bio?: string;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  technician: Technician | null;
  profileError: string | null;
  loading: boolean;
  isPasswordRecovery: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (payload: SignUpPayload) => Promise<{ error: string | null; needsConfirmation: boolean }>;
  requestPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  role: UserRole | null;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [technician, setTechnician] = useState<Technician | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.location.hash.includes('type=recovery')
  );

  const loadUserRecords = useCallback(async (authUser: User) => {
    if (!isSupabaseConfigured) return;
    setProfileError(null);

    const { data: profileData, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (fetchError) {
      console.error('Error loading profile:', fetchError.message);
      setProfileError(fetchError.message);
      setProfile(null);
      setTechnician(null);
      return;
    }

    let loadedProfile = profileData as Profile | null;

    // Self-heal if auth user exists but profiles row was not created yet
    if (!loadedProfile) {
      const meta = authUser.user_metadata ?? {};
      const desiredRole: UserRole = meta.role === 'technician' ? 'technician' : 'customer';
      const fallbackName =
        (typeof meta.full_name === 'string' && meta.full_name.trim().length >= 2
          ? meta.full_name.trim()
          : authUser.email?.split('@')[0]) || 'HomeFix User';

      const { data: insertedProfile, error: insertErr } = await supabase
        .from('profiles')
        .upsert(
          {
            id: authUser.id,
            full_name: fallbackName,
            email: authUser.email ?? `${authUser.id}@homefix.local`,
            phone: typeof meta.phone === 'string' && meta.phone.trim() ? meta.phone.trim() : null,
            address:
              typeof meta.address === 'string' && meta.address.trim() ? meta.address.trim() : null,
            role: desiredRole,
          },
          { onConflict: 'id' }
        )
        .select()
        .maybeSingle();

      if (insertErr) {
        console.error('Error creating missing profile:', insertErr.message);
        setProfileError(insertErr.message);
        setProfile(null);
        setTechnician(null);
        return;
      }
      loadedProfile = insertedProfile as Profile | null;
    }

    setProfile(loadedProfile);

    if (loadedProfile?.role === 'technician') {
      const { data: techData } = await supabase
        .from('technicians')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      if (!techData) {
        const meta = authUser.user_metadata ?? {};
        const { data: insertedTech } = await supabase
          .from('technicians')
          .insert({
            id: authUser.id,
            bio:
              typeof meta.bio === 'string' && meta.bio.trim()
                ? meta.bio.trim()
                : 'Experienced HomeFix repair specialist.',
            service_area:
              typeof meta.service_area === 'string' && meta.service_area.trim()
                ? meta.service_area.trim()
                : 'General / Nationwide',
            is_available: true,
          })
          .select()
          .maybeSingle();
        setTechnician((insertedTech as Technician | null) ?? null);
      } else {
        setTechnician(techData as Technician);
      }
    } else {
      setTechnician(null);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) {
      await loadUserRecords(user);
    }
  }, [user, loadUserRecords]);

  useEffect(() => {
    let mounted = true;

    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const currentSession = data.session;
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      if (currentSession?.user) {
        await loadUserRecords(currentSession.user);
      }
      if (mounted) setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!mounted) return;
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      } else if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false);
      }
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        await loadUserRecords(nextSession.user);
      } else {
        setProfile(null);
        setTechnician(null);
        setProfileError(null);
      }
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadUserRecords]);

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase connection keys are not configured yet.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? error.message : null };
  };

  const signUp = async (payload: SignUpPayload) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase connection keys are not configured yet.', needsConfirmation: false };
    }
    const { data, error } = await supabase.auth.signUp({
      email: payload.email,
      password: payload.password,
      options: {
        data: {
          full_name: payload.fullName,
          phone: payload.phone ?? '',
          address: payload.address ?? '',
          role: payload.role,
          service_area: payload.serviceArea ?? 'General / Nationwide',
          bio: payload.bio ?? 'Experienced HomeFix repair specialist.',
        },
      },
    });
    if (error) {
      return { error: error.message, needsConfirmation: false };
    }
    return {
      error: null,
      needsConfirmation: !data.session,
    };
  };

  const requestPasswordReset = async (email: string) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase connection keys are not configured yet.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      if (error.message.toLowerCase().includes('rate limit')) {
        return {
          error: 'Email rate limit reached. Please wait a while before requesting another reset email.',
        };
      }
      return { error: error.message };
    }
    return { error: null };
  };

  const updatePassword = async (newPassword: string) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase connection keys are not configured yet.' };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      return { error: error.message };
    }
    setIsPasswordRecovery(false);
    return { error: null };
  };

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setProfile(null);
    setTechnician(null);
    setIsPasswordRecovery(false);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        technician,
        profileError,
        loading,
        isPasswordRecovery,
        signIn,
        signUp,
        requestPasswordReset,
        updatePassword,
        signOut,
        refreshProfile,
        role: profile?.role ?? null,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
