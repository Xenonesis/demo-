import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useSegments } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Session } from '@supabase/supabase-js';

interface User {
  id: string;
  email: string;
  name: string;
  role?: 'explorer' | 'creator' | 'guide';
  interests?: string[];
  subscription_tier?: 'free' | 'premium';
  identity?: 'lurker' | 'seeker' | 'full';
  avatar_url?: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function useProtectedRoute(user: User | null, isLoading: boolean) {
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Don't navigate while still loading or if segments aren't ready yet
    if (isLoading || !segments || segments.length === 0) {
      return;
    }

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboarding = segments[0] === 'onboarding';
    const inProtectedRoute = segments[0] === '(tabs)';
    
    // Use a small timeout to ensure router is ready
    const timeoutId = setTimeout(() => {
      if (!user && inProtectedRoute) {
        router.replace('/onboarding');
      }
      
      if (user && (inAuthGroup || inOnboarding)) {
        router.replace('/(tabs)');
      }
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [user, segments, isLoading]);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useProtectedRoute(user, isLoading);

  useEffect(() => {
    // Check current session and set up auth state listener
    async function initializeAuth() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
        if (session?.user) {
          await fetchUserProfile(session.user.id);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        // Clear user state on initialization error
        setUser(null);
        setSession(null);
        await AsyncStorage.removeItem('user');
      } finally {
        setIsLoading(false);
      }
    }

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session);
      if (session?.user) {
        await fetchUserProfile(session.user.id);
      } else {
        setUser(null);
        await AsyncStorage.removeItem('user');
      }
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchUserProfile = async (userId: string) => {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle(); // Use maybeSingle() instead of single() to handle missing profiles

      if (error) throw error;

      if (profile) {
        const userData: User = {
          id: userId,
          email: session?.user?.email || '',
          name: profile.full_name,
          role: profile.role,
          interests: profile.interests,
          subscription_tier: profile.subscription_tier,
          identity: profile.identity,
          avatar_url: profile.avatar_url
        };

        setUser(userData);
        await AsyncStorage.setItem('user', JSON.stringify(userData));
      } else {
        // Profile doesn't exist yet - this can happen right after signup
        // before the database trigger creates it
        console.log('Profile not found for user, may still be creating...');
        // Retry after a short delay
        setTimeout(() => fetchUserProfile(userId), 1000);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      // Don't sign out immediately - profile might just be creating
      setUser(null);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (
    name: string, 
    email: string, 
    password: string, 
    role: 'explorer' | 'creator' | 'guide' = 'explorer',
    interests: string[] = [],
    subscription_tier: 'free' | 'premium' = 'free'
  ) => {
    try {
      const { data: existingUser } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', email.split('@')[0])
        .single();

      if (existingUser) {
        throw new Error('User already registered');
      }

      const { data: { user }, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) throw authError;
      if (!user) throw new Error('No user returned after signup');

      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          username: email.split('@')[0],
          full_name: name,
          role,
          interests,
          subscription_tier,
        });

      if (profileError) throw profileError;
    } catch (error) {
      // Enhanced error logging with full error details
      console.error('Sign up error:', error);
      
      if (error instanceof Error) {
        console.error('Error details:', {
          message: error.message,
          stack: error.stack,
          name: error.name
        });
        throw error; // Re-throw the original error to preserve the message
      } else if (typeof error === 'object' && error !== null) {
        // Handle Supabase error objects
        const supabaseError = error as any;
        const errorMessage = supabaseError.message || 
                           supabaseError.error_description || 
                           'An unexpected error occurred during signup';
        console.error('Supabase error object:', {
          message: supabaseError.message,
          code: supabaseError.code,
          details: supabaseError.details,
          hint: supabaseError.hint
        });
        throw new Error(errorMessage);
      } else {
        console.error('Unexpected sign up error type:', typeof error);
        throw new Error('An unexpected error occurred during signup');
      }
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    await AsyncStorage.removeItem('user');
    setUser(null);
    setSession(null);
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        signIn,
        signUp,
        signOut,
        resetPassword,
      }}
    >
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