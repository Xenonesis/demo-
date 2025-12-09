import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { ArrowRight } from 'lucide-react-native';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Animated, { 
  FadeIn,
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';

export default function WelcomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  
  const handleStart = () => {
    router.push('/onboarding/identity');
  };
  
  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        <Animated.View 
          entering={FadeIn.delay(200).duration(1000)}
          style={styles.imageContainer}
        >
          <Image
            source={{ uri: 'https://images.pexels.com/photos/2387873/pexels-photo-2387873.jpeg' }}
            style={styles.image}
          />
          <View 
            style={[
              styles.overlay,
              { backgroundColor: theme.colors.background.primary }
            ]}
          />
        </Animated.View>

        <Animated.View 
          entering={FadeInDown.delay(400).duration(1000)}
          style={styles.content}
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
            Welcome to Arc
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
            Discover unique side quests, track your progress, and share your story with fellow adventurers.
          </Text>
        </Animated.View>

        <Animated.View 
          entering={FadeInUp.delay(600).duration(1000)}
          style={styles.footer}
        >
          <TouchableOpacity 
            style={[
              styles.startButton,
              { backgroundColor: theme.colors.silver.primary }
            ]} 
            onPress={handleStart}
          >
            <Text style={[styles.buttonText, { color: theme.colors.text.primary }]}>
              Get Started
            </Text>
            <ArrowRight size={20} color={theme.colors.text.primary} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[
              styles.loginButton,
              { backgroundColor: theme.colors.background.secondary }
            ]} 
            onPress={() => router.push('/(auth)/login')}
          >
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
      </View>
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  imageContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '60%',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    opacity: 0.9,
  },
  content: {
    position: 'absolute',
    bottom: '25%',
    left: 0,
    right: 0,
    padding: 24,
  },
  title: {
    fontSize: 40,
    marginBottom: 16,
    lineHeight: 48,
  },
  description: {
    fontSize: 18,
    lineHeight: 24,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 24,
    right: 24,
    gap: 16,
  },
  startButton: {
    flexDirection: 'row',
    height: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  loginButton: {
    height: 48,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginText: {
    fontSize: 14,
  },
});