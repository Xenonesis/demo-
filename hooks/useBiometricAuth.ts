import { useState, useEffect } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';

interface BiometricAuthState {
  isAvailable: boolean;
  isEnabled: boolean;
  biometricType: string;
}

export const useBiometricAuth = () => {
  const [state, setState] = useState<BiometricAuthState>({
    isAvailable: false,
    isEnabled: false,
    biometricType: '',
  });

  // Check if biometric authentication is available and enabled
  useEffect(() => {
    const checkBiometrics = async () => {
      try {
        // Check if hardware is available
        const compatible = await LocalAuthentication.hasHardwareAsync();
        
        if (!compatible) {
          setState({
            isAvailable: false,
            isEnabled: false,
            biometricType: '',
          });
          return;
        }

        // Check if biometrics are enrolled
        const enrolled = await LocalAuthentication.isEnrolledAsync();
        
        // Get authentication type (Face ID, Touch ID, Fingerprint, etc.)
        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
        let biometricType = 'Biometrics';
        
        // Format biometric type for user display
        if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
          biometricType = 'Face ID';
        } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
          biometricType = 'Touch ID/Fingerprint';
        }
        
        // Check if the user has enabled biometric login in preferences
        const biometricEnabled = await AsyncStorage.getItem('biometric_auth_enabled');

        setState({
          isAvailable: compatible && enrolled,
          isEnabled: biometricEnabled === 'true',
          biometricType,
        });
      } catch (error) {
        console.error('Error checking biometrics:', error);
        setState({
          isAvailable: false,
          isEnabled: false,
          biometricType: '',
        });
      }
    };
    
    checkBiometrics();
  }, []);

  // Enable or disable biometric authentication
  const toggleBiometricAuth = async (value: boolean) => {
    try {
      // Update state
      setState(prev => ({ ...prev, isEnabled: value }));
      
      // Save setting to AsyncStorage for quick local reference
      await AsyncStorage.setItem('biometric_auth_enabled', value.toString());
      
      // If user is logged in, also save to database
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user?.id) {
        await supabase.from('user_preferences').upsert({
          user_id: session.user.id,
          biometric_auth: value,
        }, { onConflict: 'user_id' });
      }

      return true;
    } catch (error) {
      console.error('Error toggling biometric auth:', error);
      return false;
    }
  };

  // Authenticate using biometrics
  const authenticateWithBiometrics = async (promptMessage = 'Authenticate to continue') => {
    try {
      if (!state.isAvailable || !state.isEnabled) {
        return { success: false, error: 'Biometric authentication not available or enabled' };
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage,
        fallbackLabel: 'Use passcode',
        disableDeviceFallback: false,
      });

      return { 
        success: result.success,
        error: result.success ? null : 'Authentication failed'
      };
    } catch (error) {
      console.error('Biometric authentication error:', error);
      return { 
        success: false, 
        error: 'Authentication error'
      };
    }
  };

  // Get saved credentials (if any)
  const getBiometricCredentials = async () => {
    try {
      const email = await AsyncStorage.getItem('biometric_auth_email');
      
      if (!email) {
        return null;
      }
      
      return { email };
    } catch (error) {
      console.error('Error getting biometric credentials:', error);
      return null;
    }
  };

  // Save credentials for biometric login
  const saveBiometricCredentials = async (email: string) => {
    try {
      await AsyncStorage.setItem('biometric_auth_email', email);
      return true;
    } catch (error) {
      console.error('Error saving biometric credentials:', error);
      return false;
    }
  };

  // Clear saved biometric credentials
  const clearBiometricCredentials = async () => {
    try {
      await AsyncStorage.removeItem('biometric_auth_email');
      return true;
    } catch (error) {
      console.error('Error clearing biometric credentials:', error);
      return false;
    }
  };

  return {
    ...state,
    toggleBiometricAuth,
    authenticateWithBiometrics,
    getBiometricCredentials,
    saveBiometricCredentials,
    clearBiometricCredentials,
  };
};
