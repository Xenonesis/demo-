import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Platform, ViewStyle, TextStyle, KeyboardAvoidingView, ScrollView } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useBiometricAuth } from '@/hooks/useBiometricAuth';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Button from '@/components/Button';
import { Mail, Lock, ArrowRight, Fingerprint, Eye, EyeOff, AlertCircle } from 'lucide-react-native';
import { ActivityIndicator } from 'react-native';

export default function LoginScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { signIn, isLoading: authLoading } = useAuth();
  const { isAvailable, isEnabled, biometricType, authenticateWithBiometrics, getBiometricCredentials, saveBiometricCredentials } = useBiometricAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showBiometricPrompt, setShowBiometricPrompt] = useState(false);
  
  // Email validation
  const isEmailValid = email.length === 0 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  useEffect(() => {
    // Check if biometric authentication is available and enabled
    const checkBiometricAuth = async () => {
      if (isAvailable && isEnabled) {
        // Try to get stored email
        const credentials = await getBiometricCredentials();
        if (credentials?.email) {
          setEmail(credentials.email);
          setShowBiometricPrompt(true);
        }
      }
    };
    
    checkBiometricAuth();
  }, [isAvailable, isEnabled]);

  const handleBiometricAuth = async () => {
    try {
      setLoading(true);
      
      // Attempt biometric authentication
      const { success, error: biometricError } = await authenticateWithBiometrics(
        `Sign in with ${biometricType}`
      );
      
      if (success) {
        // Get credentials
        const credentials = await getBiometricCredentials();
        
        if (!credentials?.email) {
          throw new Error('No stored credentials found');
        }
        
        // We don't store password for security, just use the email for the input field
        // and require user to enter password
        if (!password) {
          setError('Please enter your password');
          setLoading(false);
          return;
        }
        
        // Attempt sign in with the retrieved email and user-entered password
        await signIn(credentials.email, password);
      } else {
        throw new Error(biometricError || 'Biometric authentication failed');
      }
    } catch (err) {
      console.error('Biometric login error:', err);
      setError('Biometric authentication failed. Please sign in with your password.');
    } finally {
      setLoading(false);
      setShowBiometricPrompt(false);
    }
  };

  const handleLogin = async () => {
    // Clear any previous errors
    setError(null);

    // Validation
    if (!email.trim()) {
      setError('Please enter your email');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (!password) {
      setError('Please enter your password');
      return;
    }

    setLoading(true);

    try {
      await signIn(email.trim().toLowerCase(), password);
      
      // On successful login, save the email for biometric login if enabled
      if (isAvailable && isEnabled) {
        await saveBiometricCredentials(email.trim().toLowerCase());
      }
      
      // Success - navigation will be handled by the auth context
    } catch (err: any) {
      console.error('Login error:', err);
      if (err.message?.includes('Invalid login credentials')) {
        setError('Invalid email or password. Please try again.');
      } else if (err.message?.includes('Email not confirmed')) {
        setError('Please verify your email address before logging in.');
      } else {
        setError(err.message || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Prevent multiple simultaneous login attempts
  const isButtonDisabled = loading || authLoading;
  
  // Show biometric prompt when available
  useEffect(() => {
    if (showBiometricPrompt) {
      handleBiometricAuth();
    }
  }, [showBiometricPrompt]);

  return (
    <SafeAreaWrapper>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
        <View style={styles.header}>
          <Text 
            style={[
              styles.title,
              { 
                fontFamily: theme.fontFamily.titleBold,
                color: theme.colors.text.primary 
              }
            ]}
          >
            Welcome Back
          </Text>
          <Text 
            style={[
              styles.subtitle,
              { 
                fontFamily: theme.fontFamily.regular,
                color: theme.colors.text.secondary 
              }
            ]}
          >
            Sign in to continue your quest
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <View 
              style={[
                styles.inputWrapper,
                { backgroundColor: theme.colors.background.secondary }
              ]}
            >
              <Mail 
                size={20} 
                color={theme.colors.text.tertiary}
                style={styles.inputIcon}
              />
              <TextInput
                style={[
                  styles.input,
                  { 
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.primary 
                  }
                ]}
                placeholder="Email"
                placeholderTextColor={theme.colors.text.tertiary}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (error) setError(null);
                }}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                editable={!isButtonDisabled}
              />
            </View>

            <View 
              style={[
                styles.inputWrapper,
                { backgroundColor: theme.colors.background.secondary }
              ]}
            >
              <Lock 
                size={20} 
                color={theme.colors.text.tertiary}
                style={styles.inputIcon}
              />
              <TextInput
                style={[
                  styles.input,
                  { 
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.primary 
                  }
                ]}
                placeholder="Password"
                placeholderTextColor={theme.colors.text.tertiary}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (error) setError(null);
                }}
                secureTextEntry={!showPassword}
                autoComplete="password"
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                editable={!isButtonDisabled}
              />
              <TouchableOpacity 
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
                disabled={isButtonDisabled}
              >
                {showPassword ? (
                  <EyeOff size={20} color={theme.colors.text.tertiary} />
                ) : (
                  <Eye size={20} color={theme.colors.text.tertiary} />
                )}
              </TouchableOpacity>
            </View>

            {error && (
              <View style={[styles.errorContainer, { backgroundColor: theme.colors.accent.error + '20' }]}>
                <AlertCircle size={20} color={theme.colors.accent.error} />
                <Text 
                  style={[
                    styles.errorText,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.accent.error 
                    }
                  ]}
                >
                  {error}
                </Text>
              </View>
            )}

            <Link 
              href="/forgot-password"
              style={[
                styles.forgotPassword,
                { color: theme.colors.silver.primary }
              ]}
            >
              Forgot password?
            </Link>
          </View>

          <TouchableOpacity
            style={[
              styles.buttonContainer,
              { backgroundColor: theme.colors.silver.primary },
              isButtonDisabled && { opacity: 0.7 }
            ]}
            onPress={handleLogin}
            disabled={isButtonDisabled}
          >
            <Text 
              style={{
                color: '#FFFFFF',
                fontSize: 16,
                fontFamily: theme.fontFamily.bold,
                marginRight: 10
              }}
            >
              Sign In
            </Text>
            {!loading && (
              <ArrowRight 
                size={20} 
                color="#FFFFFF" 
                strokeWidth={2.5} 
              />
            )}
            {loading && (
              <ActivityIndicator size="small" color="#FFFFFF" />
            )}
          </TouchableOpacity>
          
          {/* Biometric Authentication Button */}
          {isAvailable && isEnabled && !loading && (
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 16,
                padding: 14,
                borderRadius: 6,
                backgroundColor: theme.colors.background.secondary
              }}
              onPress={() => setShowBiometricPrompt(true)}
              disabled={isButtonDisabled}
            >
              <Fingerprint 
                size={20} 
                color={theme.colors.text.primary}
                style={{ marginRight: 8 }}
              />
              <Text 
                style={{
                  fontSize: 16,
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary
                }}
              >
                Sign in with {biometricType}
              </Text>
            </TouchableOpacity>
          )}

          <View style={styles.footer}>
            <Text 
              style={[
                styles.footerText,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              Don't have an account?
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/(auth)/signup')}
              style={styles.signupLink}
              disabled={isButtonDisabled}
            >
              <Text
                style={[
                  styles.signupText,
                  { 
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.silver.primary,
                    opacity: isButtonDisabled ? 0.5 : 1
                  }
                ]}
              >
                Sign Up
              </Text>
              <ArrowRight 
                size={16} 
                color={theme.colors.silver.primary}
                style={{ 
                  marginLeft: 4,
                  opacity: isButtonDisabled ? 0.5 : 1
                }} 
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaWrapper>
  );
}

// Define types for the custom styles
interface CustomStyles {
  container: ViewStyle;
  header: ViewStyle;
  title: TextStyle;
  subtitle: TextStyle;
  form: ViewStyle;
  inputContainer: ViewStyle;
  inputWrapper: ViewStyle;
  inputIcon: ViewStyle;
  input: TextStyle;
  errorText: TextStyle;
  forgotPassword: TextStyle;
  buttonContainer: ViewStyle;
  footer: ViewStyle;
  footerText: TextStyle;
  signupLink: ViewStyle;
  signupText: TextStyle;
  biometricButton: ViewStyle;
  biometricIcon: ViewStyle;
  biometricText: TextStyle;
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    padding: 24,
  },
  header: {
    marginTop: 40,
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  form: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 56,
    fontSize: 16,
  },
  eyeIcon: {
    padding: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  forgotPassword: {
    fontSize: 14,
    textAlign: 'right',
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: 8,
    marginBottom: 24,
    backgroundColor: '#C0C0C0',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 32,
  },
  footerText: {
    fontSize: 14,
    marginRight: 8,
  },
  signupLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signupText: {
    fontSize: 14,
  },
});