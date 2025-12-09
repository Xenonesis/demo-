import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/context/ThemeContext';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import { Crown, MapPin, Clock, Tag } from 'lucide-react-native';
import Animated, { 
  FadeInDown,
  FadeInUp,
  FadeInRight,
} from 'react-native-reanimated';

const sampleQuest = {
  title: "Urban Foraging Adventure",
  description: "Discover the hidden edible treasures in your city. Learn to identify wild plants, connect with nature in unexpected places, and create a meal from your findings.",
  image: "https://images.pexels.com/photos/6765833/pexels-photo-6765833.jpeg",
  location: "Your Local Area",
  duration: "4-6 hours",
  tags: ["Nature", "Adventure", "Learning"],
};

export default function PreviewScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [showUpgrade, setShowUpgrade] = useState(false);

  const handleUpgrade = () => {
    // TODO: Implement upgrade flow
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.push('/onboarding/signup');
  };

  const handleContinue = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.push('/onboarding/signup');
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
            Your First Quest Awaits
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
            Based on your interests, we think you'll love this
          </Text>
        </Animated.View>

        <Animated.View 
          entering={FadeInUp.delay(400).duration(1000)}
          style={[
            styles.questCard,
            { backgroundColor: theme.colors.background.secondary }
          ]}
        >
          <Image 
            source={{ uri: sampleQuest.image }} 
            style={styles.questImage}
          />
          
          <View style={styles.questContent}>
            <Text 
              style={[
                styles.questTitle,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              {sampleQuest.title}
            </Text>

            <Text 
              style={[
                styles.questDescription,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              {sampleQuest.description}
            </Text>

            <View style={styles.questMeta}>
              <View style={styles.metaItem}>
                <MapPin size={16} color={theme.colors.text.tertiary} />
                <Text 
                  style={[
                    styles.metaText,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.tertiary 
                    }
                  ]}
                >
                  {sampleQuest.location}
                </Text>
              </View>

              <View style={styles.metaItem}>
                <Clock size={16} color={theme.colors.text.tertiary} />
                <Text 
                  style={[
                    styles.metaText,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.tertiary 
                    }
                  ]}
                >
                  {sampleQuest.duration}
                </Text>
              </View>
            </View>

            <View style={styles.tagsContainer}>
              {sampleQuest.tags.map((tag, index) => (
                <View 
                  key={index}
                  style={[
                    styles.tag,
                    { backgroundColor: theme.colors.background.tertiary }
                  ]}
                >
                  <Tag size={12} color={theme.colors.text.tertiary} />
                  <Text 
                    style={[
                      styles.tagText,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.text.tertiary 
                      }
                    ]}
                  >
                    {tag}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </Animated.View>

        <Animated.View 
          entering={FadeInRight.delay(600).duration(1000)}
          style={[
            styles.upgradeCard,
            { backgroundColor: theme.colors.background.secondary }
          ]}
        >
          <View style={styles.upgradeHeader}>
            <Crown size={24} color={theme.colors.silver.primary} />
            <Text 
              style={[
                styles.upgradeTitle,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Unlock Full Arc Mode
            </Text>
          </View>

          <Text 
            style={[
              styles.upgradePrice,
              { 
                fontFamily: theme.fontFamily.titleBold,
                color: theme.colors.text.primary 
              }
            ]}
          >
            €4.99
            <Text 
              style={[
                styles.upgradePeriod,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.tertiary 
                }
              ]}
            >
              /month
            </Text>
          </Text>

          <View style={styles.benefitsList}>
            {[
              'Unlimited GPT-generated quests',
              'Full map tracking & location tools',
              'Submit side quests to creators',
              'Vote on exclusive lore decisions',
              'Access legendary quests',
              'Premium quest templates',
            ].map((benefit, index) => (
              <View key={index} style={styles.benefitItem}>
                <View 
                  style={[
                    styles.benefitDot,
                    { backgroundColor: theme.colors.silver.primary }
                  ]} 
                />
                <Text 
                  style={[
                    styles.benefitText,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  {benefit}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>

        <Animated.View 
          entering={FadeInDown.delay(800).duration(1000)}
          style={styles.footer}
        >
          <TouchableOpacity
            style={[
              styles.upgradeButton,
              { backgroundColor: theme.colors.silver.primary }
            ]}
            onPress={handleUpgrade}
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
              Unlock Full Arc Mode
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.continueButton,
              { backgroundColor: theme.colors.background.secondary }
            ]}
            onPress={handleContinue}
          >
            <Text 
              style={[
                styles.buttonText,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              Continue with Free Arc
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
  questCard: {
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 24,
  },
  questImage: {
    width: '100%',
    height: 200,
  },
  questContent: {
    padding: 20,
  },
  questTitle: {
    fontSize: 24,
    marginBottom: 8,
  },
  questDescription: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  questMeta: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 14,
    marginLeft: 6,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 4,
  },
  tagText: {
    fontSize: 12,
  },
  upgradeCard: {
    padding: 24,
    borderRadius: 8,
    marginBottom: 24,
  },
  upgradeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  upgradeTitle: {
    fontSize: 20,
  },
  upgradePrice: {
    fontSize: 32,
    marginBottom: 24,
  },
  upgradePeriod: {
    fontSize: 14,
  },
  benefitsList: {
    gap: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  benefitDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 12,
  },
  benefitText: {
    fontSize: 14,
  },
  footer: {
    gap: 12,
    marginTop: 'auto',
  },
  upgradeButton: {
    height: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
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