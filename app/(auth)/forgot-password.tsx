import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, KeyboardAvoidingView, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Button from '@/components/Button';
import { Mail, CheckCircle, AlertCircle } from 'lucide-react-native';
import Header from '@/components/Header';

export default function ForgotPasswordScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Email validation
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleResetPassword = async () => {
    // Clear previous errors
    setError(null);

    // Validation
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    if (!isEmailValid) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      await resetPassword(email.trim().toLowerCase());
      setSuccess(true);
    } catch (err: any) {
      console.error('Reset password error:', err);
      if (err.message?.includes('not found')) {
        setError('No account found with this email address');
      } else {
        setError(err.message || 'Failed to send reset email. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaWrapper>
      <Header showBackButton title="Reset Password" />
      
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
            {!success ? (
              <>
                <Text 
                  style={[
                    styles.description,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  Enter your email address and we'll send you instructions to reset your password.
                </Text>

                <View style={styles.form}>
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
                      returnKeyType="done"
                      onSubmitEditing={handleResetPassword}
                      editable={!loading}
                    />
                    {email.length > 0 && (
                      isEmailValid ? (
                        <CheckCircle size={20} color={theme.colors.accent.success} style={styles.validationIcon} />
                      ) : (
                        <AlertCircle size={20} color={theme.colors.accent.error} style={styles.validationIcon} />
                      )
                    )}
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

                  <Button
                    title="Send Reset Link"
                    onPress={handleResetPassword}
                    loading={loading}
                    disabled={loading || !isEmailValid || !email.trim()}
                    style={styles.button}
                  />
                </View>
              </>
            ) : (
              <View style={styles.successContainer}>
                <View style={[styles.successIcon, { backgroundColor: theme.colors.accent.success + '20' }]}>
                  <CheckCircle size={64} color={theme.colors.accent.success} />
                </View>
                
                <Text 
                  style={[
                    styles.successTitle,
                    { 
                      fontFamily: theme.fontFamily.titleBold,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  Check Your Email
                </Text>
                
                <Text 
                  style={[
                    styles.successText,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  We've sent password reset instructions to{'\n'}
                  <Text style={{ fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }}>
                    {email}
                  </Text>
                  {'\n\n'}
                  Please check your inbox and follow the instructions to reset your password.
                </Text>
                
                <Button
                  title="Back to Login"
                  onPress={() => router.push('/(auth)/login')}
                  style={styles.button}
                />
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaWrapper>
  );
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
  description: {
    fontSize: 16,
    marginBottom: 32,
    marginTop: 8,
    lineHeight: 24,
  },
  form: {
    flex: 1,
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
  validationIcon: {
    marginLeft: 8,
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
  button: {
    marginTop: 8,
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  successIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 28,
    marginBottom: 16,
    textAlign: 'center',
  },
  successText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
  },
});