// Type definitions for environment variables
declare module '@env' {
  export const EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY: string;
  export const EXPO_PUBLIC_STRIPE_MERCHANT_ID: string;
}

// Augment the expo-constants module to include our environment variables
declare module 'expo-constants' {
  interface AppConfig {
    extra?: {
      EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY?: string;
      EXPO_PUBLIC_STRIPE_MERCHANT_ID?: string;
    };
  }
}
