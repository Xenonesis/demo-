import 'react-native-gesture-handler';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AuthProvider } from '@/context/AuthContext';
import { useFonts } from 'expo-font';
import { SplashScreen } from 'expo-router';
import { 
  Inter_400Regular, 
  Inter_500Medium,
  Inter_700Bold 
} from '@expo-google-fonts/inter';
import { 
  SpaceGrotesk_500Medium,
  SpaceGrotesk_700Bold 
} from '@expo-google-fonts/space-grotesk';
import { ThemeProvider } from '@/context/ThemeContext';
import { QuestProvider } from '@/context/QuestContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { View, LogBox, Platform } from 'react-native';
import { StripeProvider } from '@/lib/stripe';
import Constants from 'expo-constants';
import { ErrorBoundary } from '@/components/ErrorBoundary';

// Suppress known warnings from dependencies (native)
LogBox.ignoreLogs([
  'props.pointerEvents is deprecated',
  'Unexpected text node',
]);

// Suppress known warnings on web
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  const originalWarn = console.warn;
  const originalError = console.error;
  
  console.warn = (...args) => {
    const message = args[0]?.toString() || '';
    if (message.includes('pointerEvents') || message.includes('Unexpected text node')) {
      return;
    }
    originalWarn.apply(console, args);
  };
  
  console.error = (...args) => {
    const message = args[0]?.toString() || '';
    if (message.includes('pointerEvents') || message.includes('Unexpected text node')) {
      return;
    }
    originalError.apply(console, args);
  };
}

// Create a client
const queryClient = new QueryClient();

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useFrameworkReady();

  const [fontsLoaded, fontError] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-Medium': Inter_500Medium,
    'Inter-Bold': Inter_700Bold,
    'SpaceGrotesk-Medium': SpaceGrotesk_500Medium,
    'SpaceGrotesk-Bold': SpaceGrotesk_700Bold,
  });

  // Hide splash screen once fonts are loaded
  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  // Get Stripe publishable key from environment variables
  const stripePublishableKey = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';
  const stripeMerchantId = process.env.EXPO_PUBLIC_STRIPE_MERCHANT_ID || '';
  
  // Always render the Stack navigator, but optionally show a loading view
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <StripeProvider
              publishableKey={stripePublishableKey}
              merchantIdentifier={stripeMerchantId}
            >
              <QuestProvider>
                <View style={{ flex: 1 }}>
                  <Stack screenOptions={{ 
                    headerShown: false,
                    contentStyle: { backgroundColor: '#0C0C0C' },
                    animation: 'fade',
                  }}>
                    <Stack.Screen name="index" options={{ gestureEnabled: false }} />
                    <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
                    <Stack.Screen name="(auth)" options={{ gestureEnabled: false }} />
                    <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
                    <Stack.Screen name="quest/[id]" />
                    <Stack.Screen name="+not-found" />
                  </Stack>
                  <StatusBar style="light" />
                </View>
              </QuestProvider>
            </StripeProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}