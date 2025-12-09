import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import { Database } from '@/types/supabase';

// Hardcoded values as fallback (use the same values from your .env file)
// This ensures the web build always has access to these values
const HARDCODED_SUPABASE_URL = 'https://cbnjkarlolfuiotpvqce.supabase.co';
const HARDCODED_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNibmprYXJsb2xmdWlvdHB2cWNlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUxNjgxNzksImV4cCI6MjA4MDc0NDE3OX0.GRYcr0CkZRIgPNukWzT9wYK0DB4xeS-34_oSGHy1DPg';

// Get environment variables with validation and fallback to hardcoded values if needed
let supabaseUrl: string;
let supabaseAnonKey: string;

// For web platform, try process.env first then fall back to hardcoded values
if (Platform.OS === 'web') {
  console.log('Web platform detected, checking env vars...');
  supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || HARDCODED_SUPABASE_URL;
  supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || HARDCODED_SUPABASE_ANON_KEY;
  
  console.log('Using Supabase URL:', supabaseUrl.substring(0, 8) + '...');
  console.log('Using Anon Key:', supabaseAnonKey ? (supabaseAnonKey.substring(0, 10) + '...') : 'Not set');
} else {
  // For native platforms, use process.env
  supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
  supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
  
  // Validate required environment variables
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Missing Supabase environment variables. Please ensure EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY are set in your .env file.'
    );
  }
}

// Create storage adapter for web compatibility
const storage = Platform.OS === 'web' ? {
  getItem: (key: string) => {
    if (typeof localStorage === 'undefined') {
      return null;
    }
    return localStorage.getItem(key);
  },
  setItem: (key: string, value: string) => {
    if (typeof localStorage === 'undefined') {
      return;
    }
    localStorage.setItem(key, value);
  },
  removeItem: (key: string) => {
    if (typeof localStorage === 'undefined') {
      return;
    }
    localStorage.removeItem(key);
  },
} : AsyncStorage;

// Create Supabase client with validated credentials and platform-specific configuration
export const supabase = createClient<Database>(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      storage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: Platform.OS === 'web'
    }
  }
);

// Helper function to check if we're in a development environment
export const isDevelopment = () => {
  return __DEV__ || process.env.NODE_ENV === 'development';
};

// Helper function to handle Supabase errors gracefully
export const handleSupabaseError = (error: any, context: string = 'operation') => {
  console.error(`Supabase ${context} error:`, error);
  
  if (error?.message?.includes('Failed to fetch')) {
    return {
      message: 'Network connection error. Please check your internet connection and try again.',
      isNetworkError: true
    };
  }
  
  if (error?.message?.includes('CORS')) {
    return {
      message: 'Configuration error. Please contact support if this persists.',
      isCorsError: true
    };
  }
  
  return {
    message: error?.message || `An error occurred during ${context}`,
    isNetworkError: false,
    isCorsError: false
  };
};
