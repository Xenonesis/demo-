// Platform-specific Stripe implementation selector
import { Platform } from 'react-native';

// On web, use the web implementation
// On native (iOS/Android), use the native implementation
export * from Platform.OS === 'web' ? './stripe.web' : './stripe.native';
