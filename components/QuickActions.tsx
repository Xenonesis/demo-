// components/QuickActions.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Compass,
  Sparkles,
  Map,
  Trophy,
  Users,
  Flame,
} from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';

interface QuickAction {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  gradient: string[];
  onPress: () => void;
}

interface QuickActionsProps {
  onExplore?: () => void;
  onAIGenerate?: () => void;
  onNearby?: () => void;
  onLeaderboard?: () => void;
  onCommunity?: () => void;
  onTrending?: () => void;
}

export default function QuickActions({
  onExplore,
  onAIGenerate,
  onNearby,
  onLeaderboard,
  onCommunity,
  onTrending,
}: QuickActionsProps) {
  const theme = useTheme();

  const actions: QuickAction[] = [
    {
      id: 'explore',
      label: 'Explore',
      icon: Compass,
      gradient: ['#667eea', '#764ba2'],
      onPress: onExplore || (() => {}),
    },
    {
      id: 'ai',
      label: 'AI Quest',
      icon: Sparkles,
      gradient: ['#f093fb', '#f5576c'],
      onPress: onAIGenerate || (() => {}),
    },
    {
      id: 'nearby',
      label: 'Nearby',
      icon: Map,
      gradient: ['#4facfe', '#00f2fe'],
      onPress: onNearby || (() => {}),
    },
    {
      id: 'trending',
      label: 'Trending',
      icon: Flame,
      gradient: ['#fa709a', '#fee140'],
      onPress: onTrending || (() => {}),
    },
    {
      id: 'leaderboard',
      label: 'Leaders',
      icon: Trophy,
      gradient: ['#a8edea', '#fed6e3'],
      onPress: onLeaderboard || (() => {}),
    },
    {
      id: 'community',
      label: 'Community',
      icon: Users,
      gradient: ['#d299c2', '#fef9d7'],
      onPress: onCommunity || (() => {}),
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {actions.map((action) => {
          const IconComponent = action.icon;
          return (
            <TouchableOpacity
              key={action.id}
              style={styles.actionItem}
              onPress={action.onPress}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={action.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.iconContainer}
              >
                <IconComponent size={22} color="#fff" />
              </LinearGradient>
              <Text
                style={[
                  styles.label,
                  {
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.text.secondary,
                  },
                ]}
              >
                {action.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  actionItem: {
    alignItems: 'center',
    width: 64,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  label: {
    fontSize: 11,
    marginTop: 6,
    textAlign: 'center',
  },
});
