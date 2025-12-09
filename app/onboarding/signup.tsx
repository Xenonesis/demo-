import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useQuests } from '@/context/QuestContext';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import { User, Mail, Lock, ArrowLeft } from 'lucide-react-native';
import Animated, { 
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';

export default function SignupScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { signUp } = useAuth();
  const { preferences } = useQuests();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignup = async () => {
    if (!name || !email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Play success haptic pattern
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      // Small delay for dramatic effect
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Play celebration pattern
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      await new Promise(resolve => setTimeout(resolve, 100));
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      await new Promise(resolve => setTimeout(resolve, 100));
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      
      await signUp(
        name,
        email,
        password,
        'explorer', // Default role
        preferences.interests || [], // Pass interests from preferences
        'free' // Default subscription tier
      );
      router.replace('/(tabs)');
    } catch (err) {
      // Play error haptic pattern
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaWrapper>
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View 
          entering={FadeInDown.delay(200).duration(1000)}
          style={styles.header}
        >
          <Text 
            style={[
              styles.title,
              { 
                fontFamily: theme.fontFamily.titleBold,
                color: theme.colors.text.primary 
              }
            ]}
          >
            Create Your Account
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
            Join the community of adventurers
          </Text>
        </Animated.View>

        <Animated.View 
          entering={FadeInUp.delay(400).duration(1000)}
          style={styles.form}
        >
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
              onChangeText={setName}
            />
          </View>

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
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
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
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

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

          <TouchableOpacity
            style={[
              styles.signupButton,
              { 
                backgroundColor: theme.colors.silver.primary,
                opacity: loading ? 0.7 : 1,
              }
            ]}
            onPress={handleSignup}
            disabled={loading}
          >
            <Text 
              style={[
                styles.buttonText,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.loginButton,
              { backgroundColor: theme.colors.background.secondary }
            ]}
            onPress={() => router.push('/(auth)/login')}
          >
            <ArrowLeft size={20} color={theme.colors.text.secondary} />
            <Text 
              style={[
                styles.loginText,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              Already have an account? Sign in
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
  },
  header: {
    marginTop: 40,
    marginBottom: 40,
  },
  title: {
    fontSize: 40,
    marginBottom: 16,
    lineHeight: 48,
  },
  subtitle: {
    fontSize: 18,
    lineHeight: 24,
  },
  form: {
    gap: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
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
  errorText: {
    fontSize: 14,
    marginTop: -8,
  },
  signupButton: {
    height: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  loginButton: {
    height: 56,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: {
    fontSize: 16,
  },
  loginText: {
    fontSize: 14,
  },
});