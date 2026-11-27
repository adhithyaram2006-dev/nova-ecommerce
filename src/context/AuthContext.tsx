import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export interface UserProfile {
  id: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  role: 'customer' | 'admin';
}

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  mockMode: boolean;
  setMockRole: (role: 'customer' | 'admin') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SUPABASE_CONFIGURED = Boolean(
  import.meta.env.VITE_SUPABASE_URL &&
  import.meta.env.VITE_SUPABASE_ANON_KEY &&
  !import.meta.env.VITE_SUPABASE_URL.includes('placeholder')
);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Mock mode fallback state when Supabase credentials are not configured
  const [mockMode, setMockMode] = useState<boolean>(!SUPABASE_CONFIGURED);
  const [mockRole, setMockRoleState] = useState<'customer' | 'admin'>('customer');

  const setMockRole = (role: 'customer' | 'admin') => {
    setMockRoleState(role);
    if (mockMode) {
      setProfile({
        id: role === 'admin' ? 'mock-admin-id' : 'mock-customer-id',
        fullName: role === 'admin' ? 'NOVA Administrator' : 'Aditya Ram',
        phone: '+91 98765 43210',
        role
      });
    }
  };

  useEffect(() => {
    if (!SUPABASE_CONFIGURED) {
      // Initialize default mock profile
      setProfile({
        id: mockRole === 'admin' ? 'mock-admin-id' : 'mock-customer-id',
        fullName: mockRole === 'admin' ? 'NOVA Administrator' : 'Aditya Ram',
        phone: '+91 98765 43210',
        role: mockRole
      });
      setLoading(false);
      return;
    }

    // Fetch initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setLoading(false);
      }
    }).catch(() => {
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (data && !error) {
        setProfile({
          id: data.id,
          fullName: data.full_name,
          phone: data.phone,
          avatarUrl: data.avatar_url,
          role: data.role || 'customer'
        });
      } else {
        // Fallback profile if row is not yet provisioned by trigger
        setProfile({
          id: userId,
          fullName: user?.user_metadata?.full_name || 'NOVA Customer',
          role: 'customer'
        });
      }
    } catch {
      setProfile({
        id: userId,
        fullName: 'NOVA Customer',
        role: 'customer'
      });
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    if (!SUPABASE_CONFIGURED || mockMode) {
      // Mock sign in
      setProfile({
        id: 'mock-user-id',
        fullName: email.includes('admin') ? 'NOVA Administrator' : 'Aditya Ram',
        phone: '+91 98765 43210',
        role: email.includes('admin') ? 'admin' : 'customer'
      });
      return { success: true };
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to sign in' };
    }
  };

  const signUp = async (email: string, password: string, fullName: string): Promise<{ success: boolean; error?: string }> => {
    if (!SUPABASE_CONFIGURED || mockMode) {
      setProfile({
        id: 'mock-user-id',
        fullName,
        role: 'customer'
      });
      return { success: true };
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName }
        }
      });
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to sign up' };
    }
  };

  const signOut = async () => {
    if (SUPABASE_CONFIGURED && !mockMode) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setProfile(null);
  };

  const isAuthenticated = Boolean(user) || mockMode;
  const isAdmin = profile?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        loading,
        isAuthenticated,
        isAdmin,
        signIn,
        signUp,
        signOut,
        mockMode,
        setMockRole
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
