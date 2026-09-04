import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, type UserProfile } from './supabase';

interface AuthState {
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  isDemo: boolean;
  signUp: (email: string, password: string, metadata: Record<string, string>) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  demoSignIn: (role: 'student' | 'teacher') => void;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  const fetchProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('auth_user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching profile:', error.message);
      return;
    }
    setProfile(data as UserProfile | null);
  }, []);

  useEffect(() => {
    let mounted = true;

    const demoRole = sessionStorage.getItem('eduattend_demo');
    if (demoRole === 'student' || demoRole === 'teacher') {
      if (!mounted) return;
      demoSignIn(demoRole);
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      if (data.session?.user) {
        fetchProfile(data.session.user.id).finally(() => {
          if (mounted) setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      (async () => {
        if (!mounted) return;
        setSession(newSession);
        if (newSession?.user) {
          await fetchProfile(newSession.user.id);
        } else {
          setProfile(null);
        }
        setLoading(false);
      })();
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const signUp = useCallback(async (email: string, password: string, metadata: Record<string, string>) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: metadata },
    });
    if (error) return { error: error.message };
    if (!data.user) return { error: 'Registration failed. Please try again.' };
    return { error: null };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setSession(null);
    setIsDemo(false);
    sessionStorage.removeItem('eduattend_demo');
  }, []);

  const refreshProfile = useCallback(async () => {
    if (session?.user) {
      await fetchProfile(session.user.id);
    }
  }, [session, fetchProfile]);

  const demoSignIn = useCallback((role: 'student' | 'teacher') => {
    const demoProfile: UserProfile = role === 'student'
      ? {
          id: 'demo-student',
          auth_user_id: 'demo-student',
          full_name: 'Demo Student',
          email: 'demo.student@eduattend.dev',
          role: 'student',
          enrollment_number: 'SBU2500460',
          teacher_id: null,
          course_program: 'B.Tech Computer Science & Engineering',
          department: 'Computer Science & Engineering',
          semester: 'Semester 7',
          section: 'A',
          batch: '2024',
          designation: null,
          assigned_subjects: null,
          profile_photo: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
      : {
          id: 'demo-teacher',
          auth_user_id: 'demo-teacher',
          full_name: 'Demo Faculty',
          email: 'demo.faculty@eduattend.dev',
          role: 'teacher',
          enrollment_number: null,
          teacher_id: 'FAC001',
          course_program: null,
          department: 'Computer Science & Engineering',
          semester: null,
          section: null,
          batch: null,
          designation: 'Associate Professor',
          assigned_subjects: ['CS402 - Distributed Systems', 'CS403 - Operating Systems'],
          profile_photo: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

    setIsDemo(true);
    setProfile(demoProfile);
    setSession({ user: { id: demoProfile.auth_user_id } } as Session);
    sessionStorage.setItem('eduattend_demo', role);
  }, []);

  const value: AuthState = {
    session,
    profile,
    loading,
    isDemo,
    signUp,
    signIn,
    demoSignIn,
    signOut,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
