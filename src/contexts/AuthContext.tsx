import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';
import type { AdminUser } from '../lib/database.types';

interface AuthContextType {
  user: User | null;
  adminUser: AdminUser | null;
  loading: boolean;
  needsInitialSetup: boolean;
  skipInitialSetup: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  checkSetupStatus: () => Promise<void>;
  setSkipInitialSetup: (skip: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsInitialSetup, setNeedsInitialSetup] = useState(false);
  const [skipInitialSetup, setSkipInitialSetup] = useState(false);

  useEffect(() => {
    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      (() => {
        if (session?.user) {
          setUser(session.user);
          fetchAdminUser(session.user.id);
        } else {
          setUser(null);
          setAdminUser(null);
        }
      })();
    });

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const checkSetupStatus = async () => {
    try {
      const { count, error } = await supabase
        .from('admin_users')
        .select('*', { count: 'exact', head: true });

      if (error) throw error;

      setNeedsInitialSetup(count === 0);
    } catch (error) {
      console.error('Error checking setup status:', error);
      setNeedsInitialSetup(false);
    }
  };

  const checkUser = async () => {
    try {
      await checkSetupStatus();

      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        setUser(session.user);
        await fetchAdminUser(session.user.id);
      }
    } catch (error) {
      console.error('Error checking user:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminUser = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching admin user:', error);
        setAdminUser(null);
        return;
      }

      if (!data) {
        console.error('No admin user found for user_id:', userId);
        setAdminUser(null);
        return;
      }

      if (!data.is_active) {
        console.error('Admin user is not active');
        setAdminUser(null);
        return;
      }

      if (data.status !== 'approved') {
        console.error('Admin user status is:', data.status);
        setAdminUser(null);
        return;
      }

      setAdminUser(data);
    } catch (error) {
      console.error('Error fetching admin user:', error);
      setAdminUser(null);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        const { data: admin, error: adminError } = await supabase
          .from('admin_users')
          .select('*')
          .eq('user_id', data.user.id)
          .maybeSingle();

        if (adminError) {
          await supabase.auth.signOut();
          throw new Error('Error fetching admin data');
        }

        if (!admin) {
          await supabase.auth.signOut();
          throw new Error('You are not authorized to access this application');
        }

        if (admin.status === 'pending') {
          await supabase.auth.signOut();
          throw new Error('Your account is pending approval. Please wait for a moderator to approve your account.');
        }

        if (admin.status === 'declined') {
          await supabase.auth.signOut();
          throw new Error('Your account has been declined. Please contact an administrator.');
        }

        if (!admin.is_active) {
          await supabase.auth.signOut();
          throw new Error('Your account has been deactivated. Please contact an administrator.');
        }

        setUser(data.user);
        setAdminUser(admin);
      }

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setAdminUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, adminUser, loading, needsInitialSetup, skipInitialSetup, signIn, signOut, checkSetupStatus, setSkipInitialSetup }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
