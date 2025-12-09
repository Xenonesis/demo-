import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  ScrollView, 
  TextInput, 
  Switch,
  TouchableOpacity,
  Platform,
  Alert
} from 'react-native';
import { useTheme, useThemeMode, ThemeMode } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import Button from './Button';
import { 
  User, Mail, Bell, Moon, Sun, Smartphone, X, Lock, ChevronRight, Fingerprint
} from 'lucide-react-native';

// Only import LocalAuthentication on native platforms
let LocalAuthentication: any;
if (Platform.OS !== 'web') {
  LocalAuthentication = require('expo-local-authentication');
}

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function SettingsModal({ visible, onClose }: SettingsModalProps) {
  const theme = useTheme();
  const { themeMode, setThemeMode } = useThemeMode();
  const { user, session, signOut } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states with default values
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [biometricSupported, setBiometricSupported] = useState(false);

  // Fetch profile data
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['user-profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  // Fetch preferences data
  const { data: preferences, isLoading: preferencesLoading } = useQuery({
    queryKey: ['user-preferences', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  // Check biometric support only on native platforms
  useEffect(() => {
    const checkBiometricSupport = async () => {
      if (Platform.OS !== 'web' && LocalAuthentication) {
        const supported = await LocalAuthentication.hasHardwareAsync();
        setBiometricSupported(supported);
        
        if (supported) {
          const savedPreference = await LocalAuthentication.isEnrolledAsync();
          setBiometricEnabled(savedPreference);
        }
      }
    };
    
    checkBiometricSupport();
  }, []);

  // Initialize form states when profile data is loaded
  useEffect(() => {
    if (profile) {
      setName(profile.full_name || '');
      setEmail(session?.user?.email || '');
    }
  }, [profile, session]);

  // Initialize preferences when data is loaded
  useEffect(() => {
    if (preferences) {
      // Set theme mode from preferences if available
      if (preferences.theme) {
        setThemeMode(preferences.theme as ThemeMode);
      }
      setEmailNotifications(preferences?.notification_settings?.email ?? false);
      setPushNotifications(preferences?.notification_settings?.push ?? false);
    }
  }, [preferences]);

  const toggleBiometric = async () => {
    if (Platform.OS !== 'web' && LocalAuthentication) {
      try {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Authenticate to enable biometric login',
          fallbackLabel: 'Use passcode',
        });

        if (result.success) {
          // Update biometric state in memory
          const newBiometricValue = !biometricEnabled;
          setBiometricEnabled(newBiometricValue);
          
          // Update preferences in Supabase
          await supabase
            .from('user_preferences')
            .upsert({
              user_id: user?.id,
              biometric_auth: newBiometricValue
            });

          // Store the preference locally using AsyncStorage
          const AsyncStorage = await import('@react-native-async-storage/async-storage');
          await AsyncStorage.default.setItem(
            'biometricEnabled',
            JSON.stringify(newBiometricValue)
          );
        }
      } catch (error) {
        console.error('Biometric error:', error);
      }
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError(null);

      // Update profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: name,
        })
        .eq('id', user?.id);

      if (profileError) throw profileError;

      // Update preferences
      const { error: prefError } = await supabase
        .from('user_preferences')
        .upsert({
          user_id: user?.id,
          theme: themeMode,
          notification_settings: {
            email: emailNotifications,
            push: pushNotifications,
          },
        });

      if (prefError) throw prefError;

      // Invalidate queries to refresh data
      await queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      await queryClient.invalidateQueries({ queryKey: ['user-preferences'] });

      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLoading(true);
      await signOut();
      onClose();
      router.replace('/onboarding');
    } catch (err) {
      setError('Failed to sign out');
    } finally {
      setLoading(false);
    }
  };

  // Show loading state while data is being fetched
  if (profileLoading || preferencesLoading) {
    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <View 
          style={[
            styles.overlay,
            { backgroundColor: 'rgba(0, 0, 0, 0.5)' }
          ]}
        >
          <View 
            style={[
              styles.modal,
              { backgroundColor: theme.colors.background.primary }
            ]}
          >
            <Text 
              style={[
                styles.loadingText,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Loading...
            </Text>
          </View>
        </View>
      </Modal>
    );
  }

  return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
      <View 
        style={[
          styles.overlay,
          { backgroundColor: 'rgba(0, 0, 0, 0.5)' }
        ]}
      >
        <View 
          style={[
            styles.modal,
            { backgroundColor: theme.colors.background.primary }
          ]}
        >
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
              Settings
            </Text>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
            >
              <X size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView 
            style={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {error && (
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
            )}

            <View style={styles.section}>
              <Text 
                style={[
                  styles.sectionTitle,
                  { 
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                Profile
              </Text>

              <View style={styles.inputGroup}>
                <View 
                  style={[
                    styles.inputWrapper,
                    { backgroundColor: theme.colors.background.secondary }
                  ]}
                >
                  <User size={20} color={theme.colors.text.tertiary} />
                  <TextInput
                    style={[
                      styles.input,
                      { 
                        color: theme.colors.text.primary,
                        fontFamily: theme.fontFamily.regular,
                      }
                    ]}
                    placeholder="Full Name"
                    placeholderTextColor={theme.colors.text.tertiary}
                    value={name}
                    onChangeText={setName}
                  />
                </View>

                <View 
                  style={[
                    styles.inputWrapper,
                    { backgroundColor: theme.colors.background.secondary }
                  ]}
                >
                  <Mail size={20} color={theme.colors.text.tertiary} />
                  <TextInput
                    style={[
                      styles.input,
                      { 
                        color: theme.colors.text.primary,
                        fontFamily: theme.fontFamily.regular,
                      }
                    ]}
                    placeholder="Email"
                    placeholderTextColor={theme.colors.text.tertiary}
                    value={email}
                    editable={false}
                  />
                </View>

                <TouchableOpacity 
                  style={[
                    styles.passwordButton,
                    { backgroundColor: theme.colors.background.secondary }
                  ]}
                  onPress={() => router.push('/forgot-password')}
                >
                  <Lock size={20} color={theme.colors.text.tertiary} />
                  <Text 
                    style={[
                      styles.passwordText,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.text.primary 
                      }
                    ]}
                  >
                    Change Password
                  </Text>
                  <ChevronRight size={16} color={theme.colors.text.tertiary} />
                </TouchableOpacity>

                {Platform.OS !== 'web' && biometricSupported && (
                  <View style={styles.optionRow}>
                    <View style={styles.optionInfo}>
                      <Fingerprint size={20} color={theme.colors.text.primary} />
                      <Text 
                        style={[
                          styles.optionText,
                          { 
                            fontFamily: theme.fontFamily.medium,
                            color: theme.colors.text.primary 
                          }
                        ]}
                      >
                        Face ID / Touch ID
                      </Text>
                    </View>
                    <Switch
                      value={biometricEnabled}
                      onValueChange={toggleBiometric}
                      trackColor={{ 
                        false: theme.colors.background.tertiary,
                        true: theme.colors.silver.primary 
                      }}
                      thumbColor={theme.colors.text.primary}
                    />
                  </View>
                )}
              </View>
            </View>

            <View style={styles.section}>
              <Text 
                style={[
                  styles.sectionTitle,
                  { 
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                Appearance
              </Text>

              <View 
                style={[
                  styles.themeToggleContainer,
                  { backgroundColor: theme.colors.background.secondary }
                ]}
              >
                <TouchableOpacity
                  style={[
                    styles.themeOption,
                    themeMode === 'light' && [
                      styles.themeOptionActive,
                      { backgroundColor: theme.colors.silver.primary }
                    ]
                  ]}
                  onPress={() => setThemeMode('light')}
                >
                  <Sun 
                    size={18} 
                    color={themeMode === 'light' ? theme.colors.background.primary : theme.colors.text.secondary} 
                  />
                  <Text 
                    style={[
                      styles.themeOptionText,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: themeMode === 'light' ? theme.colors.background.primary : theme.colors.text.secondary
                      }
                    ]}
                  >
                    Light
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.themeOption,
                    themeMode === 'dark' && [
                      styles.themeOptionActive,
                      { backgroundColor: theme.colors.silver.primary }
                    ]
                  ]}
                  onPress={() => setThemeMode('dark')}
                >
                  <Moon 
                    size={18} 
                    color={themeMode === 'dark' ? theme.colors.background.primary : theme.colors.text.secondary} 
                  />
                  <Text 
                    style={[
                      styles.themeOptionText,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: themeMode === 'dark' ? theme.colors.background.primary : theme.colors.text.secondary
                      }
                    ]}
                  >
                    Dark
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.themeOption,
                    themeMode === 'system' && [
                      styles.themeOptionActive,
                      { backgroundColor: theme.colors.silver.primary }
                    ]
                  ]}
                  onPress={() => setThemeMode('system')}
                >
                  <Smartphone 
                    size={18} 
                    color={themeMode === 'system' ? theme.colors.background.primary : theme.colors.text.secondary} 
                  />
                  <Text 
                    style={[
                      styles.themeOptionText,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: themeMode === 'system' ? theme.colors.background.primary : theme.colors.text.secondary
                      }
                    ]}
                  >
                    System
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.section}>
              <Text 
                style={[
                  styles.sectionTitle,
                  { 
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                Notifications
              </Text>

              <View 
                style={[
                  styles.optionCard,
                  { backgroundColor: theme.colors.background.secondary }
                ]}
              >
                <View style={styles.optionRow}>
                  <View style={styles.optionInfo}>
                    <Mail size={20} color={theme.colors.text.primary} />
                    <Text 
                      style={[
                        styles.optionText,
                        { 
                          fontFamily: theme.fontFamily.medium,
                          color: theme.colors.text.primary 
                        }
                      ]}
                    >
                      Email Notifications
                    </Text>
                  </View>
                  <Switch
                    value={emailNotifications}
                    onValueChange={setEmailNotifications}
                    trackColor={{ 
                      false: theme.colors.background.tertiary,
                      true: theme.colors.silver.primary 
                    }}
                    thumbColor={theme.colors.text.primary}
                  />
                </View>

                <View style={styles.optionRow}>
                  <View style={styles.optionInfo}>
                    <Bell size={20} color={theme.colors.text.primary} />
                    <Text 
                      style={[
                        styles.optionText,
                        { 
                          fontFamily: theme.fontFamily.medium,
                          color: theme.colors.text.primary 
                        }
                      ]}
                    >
                      Push Notifications
                    </Text>
                  </View>
                  <Switch
                    value={pushNotifications}
                    onValueChange={setPushNotifications}
                    trackColor={{ 
                      false: theme.colors.background.tertiary,
                      true: theme.colors.silver.primary 
                    }}
                    thumbColor={theme.colors.text.primary}
                  />
                </View>
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Button
              title="Cancel"
              variant="outline"
              onPress={onClose}
              style={styles.cancelButton}
            />
            <Button
              title="Save Changes"
              onPress={handleSubmit}
              loading={loading}
              style={styles.saveButton}
            />
          </View>
          <Button
            title="Sign Out"
            variant="outline"
            onPress={() => {
              if (Platform.OS === 'web') {
                handleLogout();
              } else {
                Alert.alert(
                  'Sign Out',
                  'Are you sure you want to sign out?',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Sign Out', onPress: handleLogout, style: 'destructive' }
                  ]
                );
              }
            }}
            style={styles.logoutButton}
            loading={loading}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    ...Platform.select({
      web: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
      },
      default: {
        justifyContent: 'flex-end',
      },
    }),
  },
  modal: {
    width: '100%',
    ...Platform.select({
      web: {
        maxWidth: 600,
        maxHeight: '90%',
        borderRadius: 8,
      },
      default: {
        height: '95%',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  title: {
    fontSize: 24,
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 16,
  },
  inputGroup: {
    gap: 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
    paddingHorizontal: 16,
    height: 56,
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
  passwordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
    padding: 16,
    marginTop: 8,
  },
  passwordText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
  },
  optionCard: {
    borderRadius: 6,
    overflow: 'hidden',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  optionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionText: {
    fontSize: 16,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
  },
  saveButton: {
    flex: 2,
  },
  errorText: {
    textAlign: 'center',
    fontSize: 14,
    marginBottom: 16,
  },
  themeToggleContainer: {
    flexDirection: 'row',
    borderRadius: 8,
    padding: 4,
  },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 6,
    gap: 6,
  },
  themeOptionActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  themeOptionText: {
    fontSize: 14,
  },
  loadingText: {
    fontSize: 16,
    textAlign: 'center',
    padding: 20,
  },
  logoutButton: {
    margin: 16,
  },
});