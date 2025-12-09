// components/EnhancedQuestCard.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Pressable,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  FadeIn,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import {
  MapPin,
  Clock,
  Users,
  Bookmark,
  ChevronRight,
  Zap,
  Trophy,
  Flame,
  AlertTriangle,
  DollarSign,
  Heart,
} from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { useRouter } from 'expo-router';
import { formatDistanceToNow } from 'date-fns';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Quest {
  id: string;
  title: string;
  description: string;
  image_url?: string;
  location?: string;
  timeframe?: string;
  budget?: 'Broke' | 'Cheap' | 'Mid' | 'Baller';
  type?: 'Safe' | 'Spicy' | 'WTF';
  created_at: string;
  participants_count?: number;
  completion_rate?: number;
  author?: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
  };
}

interface EnhancedQuestCardProps {
  quest: Quest;
  onPress?: () => void;
  onBookmark?: () => void;
  onLike?: () => void;
  isBookmarked?: boolean;
  isLiked?: boolean;
  likeCount?: number;
  variant?: 'default' | 'compact' | 'featured';
}

export default function EnhancedQuestCard({
  quest,
  onPress,
  onBookmark,
  onLike,
  isBookmarked = false,
  isLiked = false,
  likeCount = 0,
  variant = 'default',
}: EnhancedQuestCardProps) {
  const theme = useTheme();
  const router = useRouter();
  const bookmarkScale = useSharedValue(1);
  const likeScale = useSharedValue(1);
  const cardScale = useSharedValue(1);
  const [showHeart, setShowHeart] = useState(false);

  const handlePress = () => {
    cardScale.value = withSequence(
      withSpring(0.98, { damping: 15 }),
      withSpring(1, { damping: 15 })
    );
    onPress?.() || router.push(`/quest/${quest.id}`);
  };

  const handleBookmark = () => {
    bookmarkScale.value = withSequence(
      withSpring(1.3, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );
    onBookmark?.();
  };

  const handleLike = () => {
    likeScale.value = withSequence(
      withSpring(1.3, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );
    onLike?.();
  };

  const handleDoubleTap = () => {
    if (!isLiked && onLike) {
      setShowHeart(true);
      setTimeout(() => setShowHeart(false), 1000);
      handleLike();
    }
  };

  const getTypeConfig = () => {
    switch (quest.type) {
      case 'Safe':
        return {
          icon: Trophy,
          color: theme.colors.accent.success,
          bgColor: 'rgba(16, 185, 129, 0.15)',
          label: 'Safe',
        };
      case 'Spicy':
        return {
          icon: Flame,
          color: theme.colors.accent.warning,
          bgColor: 'rgba(245, 158, 11, 0.15)',
          label: 'Spicy',
        };
      case 'WTF':
        return {
          icon: AlertTriangle,
          color: theme.colors.accent.error,
          bgColor: 'rgba(220, 38, 38, 0.15)',
          label: 'WTF',
        };
      default:
        return {
          icon: Zap,
          color: theme.colors.silver.primary,
          bgColor: 'rgba(192, 192, 192, 0.15)',
          label: 'Quest',
        };
    }
  };

  const getBudgetIcons = () => {
    const count = {
      'Broke': 1,
      'Cheap': 2,
      'Mid': 3,
      'Baller': 4,
    }[quest.budget || 'Cheap'] || 2;
    
    return Array(4).fill(0).map((_, i) => (
      <DollarSign
        key={i}
        size={12}
        color={i < count ? theme.colors.accent.success : theme.colors.text.muted}
      />
    ));
  };

  const typeConfig = getTypeConfig();
  const TypeIcon = typeConfig.icon;

  const bookmarkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bookmarkScale.value }],
  }));

  const likeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: likeScale.value }],
  }));

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  if (variant === 'compact') {
    return (
      <Animated.View style={cardAnimatedStyle}>
        <TouchableOpacity
          style={[styles.compactContainer, { backgroundColor: theme.colors.background.secondary }]}
          onPress={handlePress}
          activeOpacity={0.9}
        >
          <Image source={{ uri: quest.image_url }} style={styles.compactImage} />
          <View style={styles.compactContent}>
            <Text
              style={[
                styles.compactTitle,
                { fontFamily: theme.fontFamily.bold, color: theme.colors.text.primary },
              ]}
              numberOfLines={2}
            >
              {quest.title}
            </Text>
            <View style={styles.compactMeta}>
              <View style={[styles.typeBadgeSmall, { backgroundColor: typeConfig.bgColor }]}>
                <TypeIcon size={10} color={typeConfig.color} />
                <Text style={[styles.typeLabelSmall, { color: typeConfig.color }]}>
                  {typeConfig.label}
                </Text>
              </View>
            </View>
          </View>
          <ChevronRight size={20} color={theme.colors.text.tertiary} />
        </TouchableOpacity>
      </Animated.View>
    );
  }

  if (variant === 'featured') {
    return (
      <Animated.View entering={FadeIn.duration(400)} style={cardAnimatedStyle}>
        <TouchableOpacity
          style={[styles.featuredContainer]}
          onPress={handlePress}
          activeOpacity={0.95}
        >
          <Image source={{ uri: quest.image_url }} style={styles.featuredImage} />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.featuredGradient}
          >
            <View style={styles.featuredContent}>
              <View style={[styles.typeBadge, { backgroundColor: typeConfig.bgColor }]}>
                <TypeIcon size={14} color={typeConfig.color} />
                <Text
                  style={[
                    styles.typeLabel,
                    { fontFamily: theme.fontFamily.bold, color: typeConfig.color },
                  ]}
                >
                  {typeConfig.label}
                </Text>
              </View>
              
              <Text
                style={[
                  styles.featuredTitle,
                  { fontFamily: theme.fontFamily.titleBold, color: '#fff' },
                ]}
                numberOfLines={2}
              >
                {quest.title}
              </Text>
              
              <View style={styles.featuredMeta}>
                {quest.location && (
                  <View style={styles.metaItem}>
                    <MapPin size={14} color="rgba(255,255,255,0.8)" />
                    <Text style={styles.featuredMetaText}>{quest.location}</Text>
                  </View>
                )}
                {quest.participants_count !== undefined && (
                  <View style={styles.metaItem}>
                    <Users size={14} color="rgba(255,255,255,0.8)" />
                    <Text style={styles.featuredMetaText}>
                      {quest.participants_count} joined
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </LinearGradient>
          
          <Animated.View style={[styles.featuredBookmark, bookmarkAnimatedStyle]}>
            <TouchableOpacity onPress={handleBookmark}>
              <Bookmark
                size={24}
                color="#fff"
                fill={isBookmarked ? '#fff' : 'transparent'}
              />
            </TouchableOpacity>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  // Default variant
  return (
    <Animated.View entering={FadeIn.duration(300)} style={cardAnimatedStyle}>
      <TouchableOpacity
        style={[styles.container, { backgroundColor: theme.colors.background.secondary }]}
        onPress={handlePress}
        activeOpacity={0.95}
      >
        {/* Image Section */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: quest.image_url }} style={styles.image} />
          <LinearGradient
            colors={['rgba(0,0,0,0.4)', 'transparent', 'rgba(0,0,0,0.6)']}
            style={styles.imageOverlay}
          />
          
          {/* Type Badge */}
          <View style={[styles.typeBadge, styles.typeBadgePosition, { backgroundColor: typeConfig.bgColor }]}>
            <TypeIcon size={14} color={typeConfig.color} />
            <Text
              style={[
                styles.typeLabel,
                { fontFamily: theme.fontFamily.bold, color: typeConfig.color },
              ]}
            >
              {typeConfig.label}
            </Text>
          </View>
          
          {/* Bookmark Button */}
          <Animated.View style={[styles.bookmarkButton, bookmarkAnimatedStyle]}>
            <TouchableOpacity onPress={handleBookmark} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Bookmark
                size={22}
                color="#fff"
                fill={isBookmarked ? '#fff' : 'transparent'}
              />
            </TouchableOpacity>
          </Animated.View>
          
          {/* Completion Rate */}
          {quest.completion_rate !== undefined && (
            <View style={styles.completionBadge}>
              <Text style={styles.completionText}>
                {quest.completion_rate}% complete
              </Text>
            </View>
          )}
        </View>

        {/* Content Section */}
        <View style={styles.content}>
          <Text
            style={[
              styles.title,
              { fontFamily: theme.fontFamily.titleBold, color: theme.colors.text.primary },
            ]}
            numberOfLines={2}
          >
            {quest.title}
          </Text>

          <Text
            style={[
              styles.description,
              { fontFamily: theme.fontFamily.regular, color: theme.colors.text.secondary },
            ]}
            numberOfLines={2}
          >
            {quest.description}
          </Text>

          {/* Meta Info */}
          <View style={styles.metaContainer}>
            {quest.location && (
              <View style={styles.metaItem}>
                <MapPin size={14} color={theme.colors.text.tertiary} />
                <Text
                  style={[
                    styles.metaText,
                    { fontFamily: theme.fontFamily.regular, color: theme.colors.text.tertiary },
                  ]}
                  numberOfLines={1}
                >
                  {quest.location}
                </Text>
              </View>
            )}
            
            {quest.timeframe && (
              <View style={styles.metaItem}>
                <Clock size={14} color={theme.colors.text.tertiary} />
                <Text
                  style={[
                    styles.metaText,
                    { fontFamily: theme.fontFamily.regular, color: theme.colors.text.tertiary },
                  ]}
                >
                  {quest.timeframe}
                </Text>
              </View>
            )}
          </View>

          {/* Like & Budget Row */}
          <View style={styles.footer}>
            <View style={styles.leftFooter}>
              <Animated.View style={likeAnimatedStyle}>
                <TouchableOpacity 
                  style={styles.likeButton} 
                  onPress={handleLike}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Heart
                    size={20}
                    color={isLiked ? theme.colors.accent.error : theme.colors.text.tertiary}
                    fill={isLiked ? theme.colors.accent.error : 'transparent'}
                  />
                  {likeCount > 0 && (
                    <Text
                      style={[
                        styles.likeCount,
                        { 
                          fontFamily: theme.fontFamily.medium, 
                          color: isLiked ? theme.colors.accent.error : theme.colors.text.tertiary 
                        },
                      ]}
                    >
                      {likeCount}
                    </Text>
                  )}
                </TouchableOpacity>
              </Animated.View>
              <View style={styles.budgetContainer}>
                {getBudgetIcons()}
              </View>
            </View>
            
            {quest.author && (
              <View style={styles.authorContainer}>
                <Image
                  source={{ uri: quest.author.avatar_url || 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg' }}
                  style={styles.authorAvatar}
                />
                <Text
                  style={[
                    styles.authorName,
                    { fontFamily: theme.fontFamily.medium, color: theme.colors.text.secondary },
                  ]}
                  numberOfLines={1}
                >
                  {quest.author.full_name || 'Unknown'}
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}


const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  imageContainer: {
    position: 'relative',
    height: 200,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  typeBadgePosition: {
    position: 'absolute',
    top: 12,
    left: 12,
  },
  typeLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  bookmarkButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  completionBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  completionText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
    marginBottom: 6,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  metaContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 13,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  leftFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  likeCount: {
    fontSize: 13,
  },
  budgetContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  authorAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  authorName: {
    fontSize: 13,
    maxWidth: 120,
  },
  // Compact variant styles
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  compactImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  compactContent: {
    flex: 1,
    marginLeft: 12,
  },
  compactTitle: {
    fontSize: 14,
    lineHeight: 18,
    marginBottom: 4,
  },
  compactMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeBadgeSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    gap: 2,
  },
  typeLabelSmall: {
    fontSize: 10,
    fontWeight: '600',
  },
  // Featured variant styles
  featuredContainer: {
    height: 280,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredGradient: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    padding: 20,
  },
  featuredContent: {
    gap: 8,
  },
  featuredTitle: {
    fontSize: 24,
    lineHeight: 30,
  },
  featuredMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  featuredMetaText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    marginLeft: 4,
  },
  featuredBookmark: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
