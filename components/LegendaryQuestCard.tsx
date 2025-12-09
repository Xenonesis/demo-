import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  TouchableOpacity,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { Crown, Star, Sparkles } from 'lucide-react-native';
import Animated, { 
  useAnimatedStyle, 
  withSpring,
  useSharedValue,
  withRepeat,
  withTiming
} from 'react-native-reanimated';

interface LegendaryQuestCardProps {
  quest: {
    id: string;
    title: string;
    description: string;
    price: number;
    includes: string[];
    image_url: string;
    status: string;
    created_at: string;
  };
}

export default function LegendaryQuestCard({ quest }: LegendaryQuestCardProps) {
  const theme = useTheme();
  const router = useRouter();
  const shimmer = useSharedValue(0);

  React.useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 2000 }),
      -1,
      true
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => {
    return {
      opacity: 0.3 + shimmer.value * 0.4,
    };
  });

  const navigateToQuest = () => {
    router.push(`/legendary-quest/${quest.id}`);
  };

  const formatPrice = (price: number) => {
    if (price >= 1000) {
      return `€${(price / 1000).toFixed(0)}k`;
    }
    return `€${price.toLocaleString()}`;
  };

  return (
    <TouchableOpacity 
      style={[
        styles.container,
        { 
          backgroundColor: theme.colors.background.secondary,
          borderColor: theme.colors.silver.primary,
        }
      ]} 
      onPress={navigateToQuest}
      activeOpacity={0.9}
    >
      {/* Legendary Badge */}
      <View style={[styles.legendaryBadge, { backgroundColor: theme.colors.silver.primary }]}>
        <Crown size={16} color={theme.colors.background.primary} strokeWidth={2.5} />
        <Text 
          style={[
            styles.legendaryText,
            { 
              fontFamily: theme.fontFamily.titleBold,
              color: theme.colors.background.primary 
            }
          ]}
        >
          LEGENDARY
        </Text>
      </View>

      {/* Shimmer Effect */}
      <Animated.View style={[styles.shimmerOverlay, shimmerStyle]} />

      <Image source={{ uri: quest.image_url }} style={styles.image} />
      
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text 
            style={[
              styles.title, 
              { 
                fontFamily: theme.fontFamily.titleBold,
                color: theme.colors.text.primary 
              }
            ]}
            numberOfLines={2}
          >
            {quest.title}
          </Text>
          <View style={styles.priceContainer}>
            <Text 
              style={[
                styles.price,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.silver.primary 
                }
              ]}
            >
              {formatPrice(quest.price)}
            </Text>
          </View>
        </View>
        
        <Text 
          style={[
            styles.description, 
            { 
              fontFamily: theme.fontFamily.regular,
              color: theme.colors.text.secondary 
            }
          ]}
          numberOfLines={2}
        >
          {quest.description}
        </Text>

        <View style={styles.includesContainer}>
          <Text 
            style={[
              styles.includesLabel,
              { 
                fontFamily: theme.fontFamily.medium,
                color: theme.colors.text.tertiary 
              }
            ]}
          >
            Includes:
          </Text>
          <Text 
            style={[
              styles.includesText,
              { 
                fontFamily: theme.fontFamily.regular,
                color: theme.colors.text.secondary 
              }
            ]}
            numberOfLines={1}
          >
            {quest.includes.slice(0, 2).join(' • ')}
            {quest.includes.length > 2 && ` • +${quest.includes.length - 2} more`}
          </Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.sparkles}>
            <Sparkles size={16} color={theme.colors.silver.primary} />
            <Star size={14} color={theme.colors.silver.primary} />
            <Sparkles size={12} color={theme.colors.silver.primary} />
          </View>
          <Text 
            style={[
              styles.cta,
              { 
                fontFamily: theme.fontFamily.medium,
                color: theme.colors.silver.primary 
              }
            ]}
          >
            Enquire Now
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 2,
    position: 'relative',
    ...Platform.select({
      web: {
        boxShadow: '0 8px 32px rgba(192, 192, 192, 0.15)',
      },
    }),
  },
  legendaryBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    zIndex: 2,
    gap: 6,
  },
  legendaryText: {
    fontSize: 12,
    letterSpacing: 1,
  },
  shimmerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(192, 192, 192, 0.05)',
    zIndex: 1,
  },
  image: {
    width: '100%',
    height: 240,
  },
  content: {
    padding: 20,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    flex: 1,
    marginRight: 12,
    lineHeight: 28,
  },
  priceContainer: {
    backgroundColor: 'rgba(192, 192, 192, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  price: {
    fontSize: 18,
  },
  description: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 16,
  },
  includesContainer: {
    marginBottom: 16,
  },
  includesLabel: {
    fontSize: 12,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  includesText: {
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sparkles: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cta: {
    fontSize: 16,
    letterSpacing: 0.5,
  },
});