import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/context/ThemeContext';
import { useQuests } from '@/context/QuestContext';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import { Zap, Mountain, Palette, Dumbbell, Plane, Trees as Tree, Users, Laptop, Leaf, DollarSign, Heart } from 'lucide-react-native';
import Animated, { 
  FadeInDown,
  FadeInUp,
  Layout,
} from 'react-native-reanimated';

const interestTags = [
  { id: 'chaos', label: 'Chaos', icon: Zap },
  { id: 'challenge', label: 'Challenge', icon: Mountain },
  { id: 'creative', label: 'Creative', icon: Palette },
  { id: 'fitness', label: 'Fitness', icon: Dumbbell },
  { id: 'travel', label: 'Road Trips', icon: Plane },
  { id: 'nature', label: 'Rewilding', icon: Tree },
  { id: 'social', label: 'Social', icon: Users },
  { id: 'digital', label: 'Digital Nomad', icon: Laptop },
  { id: 'spiritual', label: 'Spiritual', icon: Leaf },
  { id: 'budget', label: 'Budget Living', icon: DollarSign },
  { id: 'wellness', label: 'Wellness', icon: Heart },
];

export default function InterestsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { setPreference } = useQuests();
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const toggleTag = (tagId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedTags(prev => {
      if (prev.includes(tagId)) {
        return prev.filter(id => id !== tagId);
      }
      if (prev.length < 5) {
        return [...prev, tagId];
      }
      return prev;
    });
  };

  const handleContinue = () => {
    if (selectedTags.length >= 3) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setPreference('interests', selectedTags);
      router.push('/onboarding/preview');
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
            Tune Your Feed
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
            What types of quests do you vibe with?
          </Text>
          <Text 
            style={[
              styles.hint,
              { 
                fontFamily: theme.fontFamily.regular,
                color: theme.colors.text.tertiary 
              }
            ]}
          >
            Choose 3–5 tags
          </Text>
        </Animated.View>

        <Animated.View 
          entering={FadeInUp.delay(400).duration(1000)}
          style={styles.tagsContainer}
          layout={Layout.springify()}
        >
          {interestTags.map((tag) => {
            const isSelected = selectedTags.includes(tag.id);
            return (
              <TouchableOpacity
                key={tag.id}
                style={[
                  styles.tagButton,
                  {
                    backgroundColor: isSelected 
                      ? theme.colors.silver.primary 
                      : theme.colors.background.secondary,
                  },
                ]}
                onPress={() => toggleTag(tag.id)}
                activeOpacity={0.8}
              >
                <tag.icon
                  size={20}
                  color={isSelected 
                    ? theme.colors.text.primary 
                    : theme.colors.text.tertiary
                  }
                  style={styles.tagIcon}
                />
                <Text 
                  style={[
                    styles.tagText,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: isSelected 
                        ? theme.colors.text.primary 
                        : theme.colors.text.secondary
                    }
                  ]}
                >
                  {tag.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </Animated.View>

        <Animated.View 
          entering={FadeInDown.delay(600).duration(1000)}
          style={styles.footer}
        >
          <TouchableOpacity
            style={[
              styles.continueButton,
              {
                backgroundColor: selectedTags.length >= 3 
                  ? theme.colors.silver.primary
                  : theme.colors.background.tertiary,
                opacity: selectedTags.length >= 3 ? 1 : 0.5,
              },
            ]}
            onPress={handleContinue}
            disabled={selectedTags.length < 3}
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
              Continue ({selectedTags.length}/5)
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
    marginBottom: 8,
    lineHeight: 24,
  },
  hint: {
    fontSize: 14,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 40,
  },
  tagButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  tagIcon: {
    marginRight: 8,
  },
  tagText: {
    fontSize: 14,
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