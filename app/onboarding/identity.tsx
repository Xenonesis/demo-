import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/context/ThemeContext';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import { Eye, Compass, Sparkles } from 'lucide-react-native';
import Animated, { 
  FadeInDown,
  FadeInRight,
} from 'react-native-reanimated';

const identityOptions = [
  {
    id: 'lurker',
    title: 'Lurker of Lore',
    description: 'I follow quests. I love watching lives unfold.',
    icon: Eye,
  },
  {
    id: 'seeker',
    title: 'Seeker of Side Quests',
    description: 'I\'m dipping in, starting to shape my own story.',
    icon: Compass,
  },
  {
    id: 'full',
    title: 'Full Arc Mode',
    description: 'I live and breathe side quests. I\'m here to share and earn.',
    icon: Sparkles,
  },
];

export default function IdentityScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [selectedIdentity, setSelectedIdentity] = useState<string | null>(null);

  const handleContinue = () => {
    if (selectedIdentity) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      router.push('/onboarding/interests');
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
            Choose Your Arc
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
            What brings you to Arc?
          </Text>
        </Animated.View>

        <View style={styles.optionsContainer}>
          {identityOptions.map((option, index) => (
            <Animated.View
              key={option.id}
              entering={FadeInRight.delay(400 + index * 200).duration(1000)}
            >
              <TouchableOpacity
                style={[
                  styles.optionCard,
                  {
                    backgroundColor: theme.colors.background.secondary,
                    borderColor: selectedIdentity === option.id 
                      ? theme.colors.silver.primary 
                      : 'transparent',
                  },
                ]}
                onPress={() => setSelectedIdentity(option.id)}
                activeOpacity={0.8}
              >
                <View 
                  style={[
                    styles.iconContainer,
                    {
                      backgroundColor: selectedIdentity === option.id
                        ? 'rgba(147, 51, 234, 0.1)'
                        : theme.colors.background.tertiary,
                    },
                  ]}
                >
                  <option.icon 
                    size={32}
                    color={selectedIdentity === option.id
                      ? theme.colors.silver.primary
                      : theme.colors.text.tertiary
                    }
                  />
                </View>

                <Text 
                  style={[
                    styles.optionTitle,
                    { 
                      fontFamily: theme.fontFamily.titleBold,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  {option.title}
                </Text>

                <Text 
                  style={[
                    styles.optionDescription,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  {option.description}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>

        <Animated.View 
          entering={FadeInDown.delay(1200).duration(1000)}
          style={styles.footer}
        >
          <TouchableOpacity
            style={[
              styles.continueButton,
              {
                backgroundColor: selectedIdentity 
                  ? theme.colors.silver.primary
                  : theme.colors.background.tertiary,
                opacity: selectedIdentity ? 1 : 0.5,
              },
            ]}
            onPress={handleContinue}
            disabled={!selectedIdentity}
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
              Continue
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
  optionsContainer: {
    gap: 16,
    marginBottom: 40,
  },
  optionCard: {
    padding: 24,
    borderRadius: 8,
    borderWidth: 2,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  optionTitle: {
    fontSize: 24,
    marginBottom: 8,
  },
  optionDescription: {
    fontSize: 16,
    lineHeight: 24,
  },
  footer: {
    marginTop: 'auto',
  },
  continueButton: {
    height: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 16,
  },
});