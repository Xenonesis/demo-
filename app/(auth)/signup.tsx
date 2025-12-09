import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Button from '@/components/Button';
import { Mail, Lock, User, ArrowLeft, Eye, EyeOff, CheckCircle, XCircle, AlertCircle } from 'lucide-react-native';

export default function SignupScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordFocused, setPasswordFocused] = useState(false);

  // Password validation
  const hasMinLength = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;
  const isPasswordValid = hasMinLength && hasUpperCase && hasLowerCase && hasNumber;

  // Email validation
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSignup = async () => {
    // Clear previous errors
    setError(null);

    // Validation
    if (!name.trim()) {
      setError('Please enter your full name');
      return;
    }

    if (!email.trim()) {
      setError('Please enter your email');
      return;
    }

    if (!isEmailValid) {
      setError('Please enter a valid email address');
      return;
    }

    if (!password) {
      setError('Please enter a password');
      return;
    }

    if (!isPasswordValid) {
      setError('Password does not meet security requirements');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      await signUp(name.trim(), email.trim().toLowerCase(), password);
      // Success - navigation will be handled by the auth context
      router.replace('/onboarding');
    } catch (err: any) {
      console.error('Signup error:', err);
      if (err.message.includes('already registered') || err.message.includes('already exists')) {
        setError('An account with this email already exists');
      } else if (err.message.includes('Invalid email')) {
        setError('Please enter a valid email address');
      } else if (err.message.includes('Password')) {
        setError('Password does not meet requirements');
      } else {
        setError(err.message || 'Failed to create account. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const PasswordRequirement = ({ met, text }: { met: boolean; text: string }) => (
    <View style={styles.requirementRow}>
      {met ? (
        <CheckCircle size={16} color={theme.colors.accent.success} />
      ) : (
        <XCircle size={16} color={theme.colors.text.tertiary} />
      )}
      <Text
        style={[
          styles.requirementText,
          {
            fontFamily: theme.fontFamily.regular,
            color: met ? theme.colors.accent.success : theme.colors.text.tertiary,
          },
        ]}
      >
        {text}
      </Text>
    </View>
  );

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
                Create Account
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
                Start your adventure today
              </Text>
            </View>

            <View style={styles.form}>
              <View style={styles.inputContainer}>
                {/* Name Input */}
                <View 
                  style={[
                    styles.inputWrapper,
                    { backgroundColor: theme.colors.background.secondary }
                  ]}
                >
                  <User 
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
                    placeholder="Full Name"
                    placeholderTextColor={theme.colors.text.tertiary}
                    value={name}
                    onChangeText={(text) => {
                      setName(text);
                      if (error) setError(null);
                    }}
                    autoCapitalize="words"
                    returnKeyType="next"
                    editable={!loading}
                  />
                </View>

                {/* Email Input */}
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
                    returnKeyType="next"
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

                {/* Password Input */}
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
                    returnKeyType="next"
                    onFocus={() => setPasswordFocused(true)}
                    editable={!loading}
                  />
                  <TouchableOpacity 
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeIcon}
                  >
                    {showPassword ? (
                      <EyeOff size={20} color={theme.colors.text.tertiary} />
                    ) : (
                      <Eye size={20} color={theme.colors.text.tertiary} />
                    )}
                  </TouchableOpacity>
                </View>

                {/* Password Requirements */}
                {(passwordFocused || password.length > 0) && (
                  <View style={[styles.requirementsContainer, { backgroundColor: theme.colors.background.secondary }]}>
                    <Text style={[styles.requirementsTitle, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.secondary }]}>
                      Password must contain:
                    </Text>
                    <PasswordRequirement met={hasMinLength} text="At least 8 characters" />
                    <PasswordRequirement met={hasUpperCase} text="One uppercase letter" />
                    <PasswordRequirement met={hasLowerCase} text="One lowercase letter" />
                    <PasswordRequirement met={hasNumber} text="One number" />
                  </View>
                )}

                {/* Confirm Password Input */}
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
                    placeholder="Confirm Password"
                    placeholderTextColor={theme.colors.text.tertiary}
                    value={confirmPassword}
                    onChangeText={(text) => {
                      setConfirmPassword(text);
                      if (error) setError(null);
                    }}
                    secureTextEntry={!showConfirmPassword}
                    returnKeyType="done"
                    onSubmitEditing={handleSignup}
                    editable={!loading}
                  />
                  <TouchableOpacity 
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={styles.eyeIcon}
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={20} color={theme.colors.text.tertiary} />
                    ) : (
                      <Eye size={20} color={theme.colors.text.tertiary} />
                    )}
                  </TouchableOpacity>
                </View>

                {confirmPassword.length > 0 && !passwordsMatch && (
                  <View style={styles.errorRow}>
                    <AlertCircle size={16} color={theme.colors.accent.error} />
                    <Text 
                      style={[
                        styles.errorInline,
                        { 
                          fontFamily: theme.fontFamily.regular,
                          color: theme.colors.accent.error 
                        }
                      ]}
                    >
                      Passwords do not match
                    </Text>
                  </View>
                )}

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
              </View>

              <Button
                title="Create Account"
                onPress={handleSignup}
                loading={loading}
                disabled={loading || !name.trim() || !isEmailValid || !isPasswordValid || !passwordsMatch}
                style={styles.button}
              />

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
                  Already have an account?
                </Text>
                <TouchableOpacity
                  onPress={() => router.push('/(auth)/login')}
                  style={styles.loginLink}
                  disabled={loading}
                >
                  <ArrowLeft size={16} color={theme.colors.silver.primary} style={{ marginRight: 4 }} />
                  <Text style={[styles.loginText, { fontFamily: theme.fontFamily.medium, color: theme.colors.silver.primary }]}>
                    Sign In
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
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
  header: {
    marginTop: 20,
    marginBottom: 32,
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
  validationIcon: {
    marginLeft: 8,
  },
  eyeIcon: {
    padding: 8,
  },
  requirementsContainer: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  requirementsTitle: {
    fontSize: 13,
    marginBottom: 8,
  },
  requirementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  requirementText: {
    fontSize: 13,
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
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  errorInline: {
    fontSize: 13,
    marginLeft: 8,
  },
  button: {
    marginBottom: 24,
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
  loginLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loginText: {
    fontSize: 14,
  },
});