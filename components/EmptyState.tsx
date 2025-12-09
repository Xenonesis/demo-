// components/EmptyState.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Compass,
  Search,
  Users,
  Sparkles,
  Map,
  Heart,
  Bookmark,
  MessageCircle,
} from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';

type EmptyStateType = 
  | 'no-quests'
  | 'no-following'
  | 'no-bookmarks'
  | 'no-messages'
  | 'no-results'
  | 'no-notifications'
  | 'error';

interface EmptyStateProps {
  type: EmptyStateType;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

const emptyStateConfig: Record<EmptyStateType, {
  icon: React.ComponentType<any>;
  gradient: string[];
  defaultTitle: string;
  defaultDescription: string;
  defaultAction: string;
}> = {
  'no-quests': {
    icon: Compass,
    gradient: ['#667eea', '#764ba2'],
    defaultTitle: 'No Quests Yet',
    defaultDescription: 'Start your adventure by creating your first quest or exploring what others have created.',
    defaultAction: 'Create Quest',
  },
  'no-following': {
    icon: Users,
    gradient: ['#f093fb', '#f5576c'],
    defaultTitle: 'No Updates',
    defaultDescription: 'Follow some creators to see their quests and updates here.',
    defaultAction: 'Find Creators',
  },
  'no-bookmarks': {
    icon: Bookmark,
    gradient: ['#4facfe', '#00f2fe'],
    defaultTitle: 'No Saved Items',
    defaultDescription: 'Save quests and updates to your bucket list to find them easily later.',
    defaultAction: 'Explore Quests',
  },
  'no-messages': {
    icon: MessageCircle,
    gradient: ['#fa709a', '#fee140'],
    defaultTitle: 'No Messages',
    defaultDescription: 'Connect with other adventurers and start a conversation.',
    defaultAction: 'Find People',
  },
  'no-results': {
    icon: Search,
    gradient: ['#a8edea', '#fed6e3'],
    defaultTitle: 'No Results Found',
    defaultDescription: 'Try adjusting your search or filters to find what you\'re looking for.',
    defaultAction: 'Clear Filters',
  },
  'no-notifications': {
    icon: Heart,
    gradient: ['#d299c2', '#fef9d7'],
    defaultTitle: 'All Caught Up',
    defaultDescription: 'You\'ve seen all your notifications. Check back later for updates.',
    defaultAction: 'Explore',
  },
  'error': {
    icon: Sparkles,
    gradient: ['#ff6b6b', '#ee5a5a'],
    defaultTitle: 'Something Went Wrong',
    defaultDescription: 'We couldn\'t load this content. Please try again.',
    defaultAction: 'Retry',
  },
};

export default function EmptyState({
  type,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}: EmptyStateProps) {
  const theme = useTheme();
  const config = emptyStateConfig[type];
  const IconComponent = config.icon;

  // Floating animation
  const translateY = useSharedValue(0);
  
  React.useEffect(() => {
    translateY.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const floatingStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={floatingStyle}>
        <LinearGradient
          colors={config.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.iconContainer}
        >
          <IconComponent size={40} color="#fff" />
        </LinearGradient>
      </Animated.View>

      <Text
        style={[
          styles.title,
          {
            fontFamily: theme.fontFamily.titleBold,
            color: theme.colors.text.primary,
          },
        ]}
      >
        {title || config.defaultTitle}
      </Text>

      <Text
        style={[
          styles.description,
          {
            fontFamily: theme.fontFamily.regular,
            color: theme.colors.text.secondary,
          },
        ]}
      >
        {description || config.defaultDescription}
      </Text>

      <View style={styles.actions}>
        {onAction && (
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: theme.colors.silver.primary }]}
            onPress={onAction}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.primaryButtonText,
                { fontFamily: theme.fontFamily.bold },
              ]}
            >
              {actionLabel || config.defaultAction}
            </Text>
          </TouchableOpacity>
        )}

        {onSecondaryAction && secondaryActionLabel && (
          <TouchableOpacity
            style={[styles.secondaryButton, { borderColor: theme.colors.border.primary }]}
            onPress={onSecondaryAction}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.secondaryButtonText,
                {
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.secondary,
                },
              ]}
            >
              {secondaryActionLabel}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 60,
  },
  iconContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  title: {
    fontSize: 22,
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
    maxWidth: 280,
  },
  actions: {
    gap: 12,
    width: '100%',
    maxWidth: 240,
  },
  primaryButton: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 25,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 15,
    color: '#000',
  },
  secondaryButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 25,
    alignItems: 'center',
    borderWidth: 1,
  },
  secondaryButtonText: {
    fontSize: 14,
  },
});
