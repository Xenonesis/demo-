import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Switch, TouchableOpacity, Platform, Modal, Alert } from 'react-native';
import { useTheme, useThemeMode, ThemeMode } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import * as LocalAuthentication from 'expo-local-authentication';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import Button from '@/components/Button';
import { 
  User, Mail, Lock, Bell, Moon, Shield, 
  Fingerprint, Globe, Crown, LogOut, Sun, Monitor
} from 'lucide-react-native';

const themeModes: { mode: ThemeMode; label: string; icon: typeof Moon }[] = [
  { mode: 'dark', label: 'Dark', icon: Moon },
  { mode: 'light', label: 'Light', icon: Sun },
  { mode: 'system', label: 'System', icon: Monitor },
];

export default function SettingsScreen() {
  const theme = useTheme();
  const { themeMode, setThemeMode } = useThemeMode();
  const { user, session, signOut } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch user profile and preferences
  const { data: profile } = useQuery({
    queryKey: ['user-profile', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: preferences } = useQuery({
    queryKey: ['user-preferences', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user?.id)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.id,
  });

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState(session?.user?.email || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [emailNotifications, setEmailNotifications] = useState(
    preferences?.notification_settings?.email || false
  );
  const [pushNotifications, setPushNotifications] = useState(
    preferences?.notification_settings?.push || false
  );
  const [biometricEnabled, setBiometricEnabled] = useState(preferences?.biometric_auth || false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  // Check for biometric hardware support
  useEffect(() => {
    (async () => {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      setBiometricAvailable(compatible);
    })();
  }, []);

  useEffect(() => {
    if (profile) {
      setName(profile.full_name || '');
      setEmail(session?.user?.email || '');
    }
  }, [profile, session]);

  const handleUpdateProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      const { error: profileError } = await supabase
        .from('profiles')
        .update({ full_name: name, bio })
        .eq('id', user?.id);

      if (profileError) throw profileError;

      const { error: prefError } = await supabase
        .from('user_preferences')
        .upsert({
          user_id: user?.id,
          theme: themeMode,
          notification_settings: { email: emailNotifications, push: pushNotifications },
          biometric_auth: biometricEnabled,
        });

      if (prefError) throw prefError;

      await queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      await queryClient.invalidateQueries({ queryKey: ['user-preferences'] });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricToggle = async (value: boolean) => {
    try {
      if (value) {
        const compatible = await LocalAuthentication.hasHardwareAsync();
        if (!compatible) {
          Alert.alert('Incompatible Device', 'Your device does not support biometric authentication.');
          return;
        }
        const enrolled = await LocalAuthentication.isEnrolledAsync();
        if (!enrolled) {
          Alert.alert('No Biometrics Found', 'Please set up Face ID or Touch ID on your device.');
          return;
        }
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Authenticate to enable biometric login',
          fallbackLabel: 'Use passcode',
        });
        if (result.success) setBiometricEnabled(true);
      } else {
        setBiometricEnabled(false);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to setup biometric authentication');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (err) {
      setError('Failed to sign out');
    }
  };

  return (
    <SafeAreaWrapper>
      <Header title="Settings" />
      
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {error && (
          <Text style={[styles.errorText, { fontFamily: theme.fontFamily.regular, color: theme.colors.accent.error }]}>
            {error}
          </Text>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }]}>
            Profile
          </Text>
          <View style={styles.inputGroup}>
            <View style={[styles.inputWrapper, { backgroundColor: theme.colors.background.secondary }]}>
              <User size={20} color={theme.colors.text.tertiary} />
              <TextInput
                style={[styles.input, { color: theme.colors.text.primary, fontFamily: theme.fontFamily.regular }]}
                placeholder="Full Name"
                placeholderTextColor={theme.colors.text.tertiary}
                value={name}
                onChangeText={setName}
              />
            </View>
            <View style={[styles.inputWrapper, { backgroundColor: theme.colors.background.secondary, opacity: 0.7 }]}>
              <Mail size={20} color={theme.colors.text.tertiary} />
              <TextInput
                style={[styles.input, { color: theme.colors.text.secondary, fontFamily: theme.fontFamily.regular }]}
                placeholder="Email"
                placeholderTextColor={theme.colors.text.tertiary}
                value={email}
                editable={false}
                selectTextOnFocus={false}
              />
            </View>
            <TextInput
              style={[styles.bioInput, { backgroundColor: theme.colors.background.secondary, color: theme.colors.text.primary, fontFamily: theme.fontFamily.regular }]}
              placeholder="Bio"
              placeholderTextColor={theme.colors.text.tertiary}
              value={bio}
              onChangeText={setBio}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }]}>
            Appearance
          </Text>
          <View style={[styles.optionCard, { backgroundColor: theme.colors.background.secondary }]}>
            <View style={styles.themeSelectorContainer}>
              {themeModes.map(({ mode, label, icon: Icon }) => (
                <TouchableOpacity
                  key={mode}
                  style={[
                    styles.themeModeButton,
                    { backgroundColor: themeMode === mode ? theme.colors.silver.primary : 'transparent' },
                  ]}
                  onPress={() => setThemeMode(mode)}
                >
                  <Icon size={20} color={themeMode === mode ? '#000' : theme.colors.text.primary} />
                  <Text style={[
                    styles.themeModeText,
                    { fontFamily: theme.fontFamily.medium, color: themeMode === mode ? '#000' : theme.colors.text.primary }
                  ]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }]}>
            Notifications
          </Text>
          <View style={[styles.optionCard, { backgroundColor: theme.colors.background.secondary }]}>
            <View style={styles.optionRow}>
              <View style={styles.optionInfo}>
                <Mail size={20} color={theme.colors.text.primary} />
                <Text style={[styles.optionText, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }]}>
                  Email Notifications
                </Text>
              </View>
              <Switch
                value={emailNotifications}
                onValueChange={setEmailNotifications}
                trackColor={{ false: theme.colors.background.tertiary, true: theme.colors.silver.primary }}
                thumbColor={theme.colors.text.primary}
              />
            </View>
            <View style={styles.optionRow}>
              <View style={styles.optionInfo}>
                <Bell size={20} color={theme.colors.text.primary} />
                <Text style={[styles.optionText, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }]}>
                  Push Notifications
                </Text>
              </View>
              <Switch
                value={pushNotifications}
                onValueChange={setPushNotifications}
                trackColor={{ false: theme.colors.background.tertiary, true: theme.colors.silver.primary }}
                thumbColor={theme.colors.text.primary}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }]}>
            Security
          </Text>
          <View style={[styles.optionCard, { backgroundColor: theme.colors.background.secondary }]}>
            {biometricAvailable && (
              <View style={styles.optionRow}>
                <View style={styles.optionInfo}>
                  <Fingerprint size={20} color={theme.colors.text.primary} />
                  <Text style={[styles.optionText, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }]}>
                    {Platform.OS === 'ios' ? 'Face ID / Touch ID' : 'Biometric Login'}
                  </Text>
                </View>
                <Switch
                  value={biometricEnabled}
                  onValueChange={handleBiometricToggle}
                  trackColor={{ false: theme.colors.background.tertiary, true: theme.colors.silver.primary }}
                  thumbColor={theme.colors.text.primary}
                />
              </View>
            )}
            <TouchableOpacity style={styles.optionButton} onPress={() => {}}>
              <View style={styles.optionInfo}>
                <Lock size={20} color={theme.colors.text.primary} />
                <Text style={[styles.optionText, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }]}>
                  Change Password
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }]}>
            Account
          </Text>
          <View style={[styles.optionCard, { backgroundColor: theme.colors.background.secondary }]}>
            <TouchableOpacity style={styles.optionButton} onPress={() => {}}>
              <View style={styles.optionInfo}>
                <Crown size={20} color={theme.colors.silver.primary} />
                <View>
                  <Text style={[styles.optionText, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }]}>
                    Arc+ Premium
                  </Text>
                  <Text style={[styles.optionSubtext, { fontFamily: theme.fontFamily.regular, color: theme.colors.text.secondary }]}>
                    Unlock all premium features
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.optionButton} onPress={() => {}}>
              <View style={styles.optionInfo}>
                <Globe size={20} color={theme.colors.text.primary} />
                <Text style={[styles.optionText, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }]}>
                  Language
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.optionButton} onPress={() => {}}>
              <View style={styles.optionInfo}>
                <Shield size={20} color={theme.colors.text.primary} />
                <Text style={[styles.optionText, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }]}>
                  Privacy Policy
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <Button title="Save Changes" onPress={handleUpdateProfile} loading={loading} style={styles.saveButton} />
          <Button title="Sign Out" onPress={handleLogout} variant="outline" style={styles.logoutButton} />
        </View>

        <View style={styles.spacer} />
      </ScrollView>
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, marginBottom: 16 },
  inputGroup: { gap: 12 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', borderRadius: 6, paddingHorizontal: 16, height: 56 },
  input: { flex: 1, marginLeft: 12, fontSize: 16 },
  bioInput: { borderRadius: 6, padding: 16, fontSize: 16, minHeight: 120 },
  optionCard: { borderRadius: 6, overflow: 'hidden' },
  optionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255, 255, 255, 0.1)' },
  optionButton: { padding: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255, 255, 255, 0.1)' },
  optionInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  optionText: { fontSize: 16 },
  optionSubtext: { fontSize: 14 },
  buttonContainer: { gap: 12, marginTop: 8 },
  saveButton: { marginBottom: 8 },
  logoutButton: { backgroundColor: '#F3F4F6', borderRadius: 6, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  errorText: { fontSize: 14, textAlign: 'center', marginBottom: 16 },
  spacer: { height: 40 },
  themeSelectorContainer: { flexDirection: 'row', padding: 8, gap: 8 },
  themeModeButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 8 },
  themeModeText: { fontSize: 14 },
});
