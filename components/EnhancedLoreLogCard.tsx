// components/EnhancedLoreLogCard.tsx
import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Pressable,
  Share,
  Platform,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
  runOnJS,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  MoreHorizontal,
  MapPin,
  Clock,
  Eye,
  Crown,
  Verified,
  Play,
} from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { formatDistanceToNow } from 'date-fns';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_PADDING = 16;
const IMAGE_HEIGHT = 280;

interface Author {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  is_verified?: boolean;
  is_online?: boolean;
}

interface LoreLog {
  id: string;
  content: string;
  image_url?: string;
  media_url?: string;
  media_urls?: string[];
  location?: string;
  created_at: string;
  is_paywalled?: boolean;
  view_count?: number;
  author?: Author;
  quest?: { title: string };
}

interface EnhancedLoreLogCardProps {
  loreLog: LoreLog;
  onPress?: () => void;
  onAuthorPress?: (authorId: string) => void;
  onLike?: () => void;
  onComment?: () => void;
  onBookmark?: () => void;
  onShare?: () => void;
  isLiked?: boolean;
  isBookmarked?: boolean;
  likesCount?: number;
  commentsCount?: number;
}

export default function EnhancedLoreLogCard({
  loreLog,
  onPress,
  onAuthorPress,
  onLike,
  onComment,
  onBookmark,
  onShare,
  isLiked = false,
  isBookmarked = false,
  likesCount = 0,
  commentsCount = 0,
}: EnhancedLoreLogCardProps) {
  const theme = useTheme();
  const { user } = useAuth();
  const [showFullContent, setShowFullContent] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showHeartAnimation, setShowHeartAnimation] = useState(false);
  const lastTap = useRef<number>(0);

  // Animation values
  const likeScale = useSharedValue(1);
  const bookmarkScale = useSharedValue(1);
  const heartOpacity = useSharedValue(0);
  const heartScale = useSharedValue(0);
  const cardScale = useSharedValue(1);

  const images = loreLog.media_urls || 
    [loreLog.image_url, loreLog.media_url].filter(Boolean) as string[];

  const formattedTime = formatDistanceToNow(new Date(loreLog.created_at), { 
    addSuffix: true 
  });

  const isContentLong = loreLog.content.length > 150;
  const displayContent = showFullContent 
    ? loreLog.content 
    : loreLog.content.slice(0, 150);

  // Double tap to like
  const handleDoubleTap = useCallback(() => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    
    if (now - lastTap.current < DOUBLE_TAP_DELAY) {
      // Double tap detected
      if (!isLiked) {
        onLike?.();
      }
      // Show heart animation
      heartOpacity.value = 1;
      heartScale.value = withSequence(
        withSpring(1.2, { damping: 10 }),
        withTiming(1, { duration: 100 }),
        withTiming(0, { duration: 500 }, () => {
          heartOpacity.value = 0;
        })
      );
      setShowHeartAnimation(true);
      setTimeout(() => setShowHeartAnimation(false), 1000);
    }
    lastTap.current = now;
  }, [isLiked, onLike]);

  const handleLikePress = () => {
    likeScale.value = withSequence(
      withSpring(1.3, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );
    onLike?.();
  };

  const handleBookmarkPress = () => {
    bookmarkScale.value = withSequence(
      withSpring(1.3, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );
    onBookmark?.();
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this quest update: ${loreLog.content.slice(0, 100)}...`,
        url: `https://arcapp.io/lore/${loreLog.id}`,
      });
      onShare?.();
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  // Animated styles
  const likeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: likeScale.value }],
  }));

  const bookmarkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bookmarkScale.value }],
  }));

  const heartAnimatedStyle = useAnimatedStyle(() => ({
    opacity: heartOpacity.value,
    transform: [{ scale: heartScale.value }],
  }));

  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      style={[
        styles.container,
        { backgroundColor: theme.colors.background.secondary },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.authorSection}
          onPress={() => onAuthorPress?.(loreLog.author?.id || '')}
          activeOpacity={0.7}
        >
          <View style={styles.avatarContainer}>
            <Image
              source={{
                uri: loreLog.author?.avatar_url ||
                  'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg',
              }}
              style={styles.avatar}
            />
            {loreLog.author?.is_online && (
              <View style={[styles.onlineIndicator, { backgroundColor: theme.colors.accent.success }]} />
            )}
          </View>
          
          <View style={styles.authorInfo}>
            <View style={styles.authorNameRow}>
              <Text
                style={[
                  styles.authorName,
                  {
                    fontFamily: theme.fontFamily.bold,
                    color: theme.colors.text.primary,
                  },
                ]}
              >
                {user?.id === loreLog.author?.id ? 'You' : loreLog.author?.full_name || 'Unknown'}
              </Text>
              {loreLog.author?.is_verified && (
                <Verified size={14} color={theme.colors.accent.info} style={styles.verifiedBadge} />
              )}
              {loreLog.is_paywalled && (
                <Crown size={14} color={theme.colors.silver.primary} style={styles.crownBadge} />
              )}
            </View>
            
            <View style={styles.metaRow}>
              <Clock size={12} color={theme.colors.text.tertiary} />
              <Text
                style={[
                  styles.timestamp,
                  {
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.tertiary,
                  },
                ]}
              >
                {formattedTime}
              </Text>
              {loreLog.quest && (
                <>
                  <View style={[styles.dot, { backgroundColor: theme.colors.text.tertiary }]} />
                  <Text
                    style={[
                      styles.questTitle,
                      {
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.silver.primary,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {loreLog.quest.title}
                  </Text>
                </>
              )}
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.moreButton}>
          <MoreHorizontal size={20} color={theme.colors.text.tertiary} />
        </TouchableOpacity>
      </View>

      {/* Image Section with Double Tap */}
      {images.length > 0 && (
        <Pressable onPress={handleDoubleTap} style={styles.imageContainer}>
          <Image
            source={{ uri: images[currentImageIndex] }}
            style={styles.image}
            resizeMode="cover"
          />
          
          {/* Image pagination dots */}
          {images.length > 1 && (
            <View style={styles.paginationContainer}>
              {images.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    {
                      backgroundColor: index === currentImageIndex
                        ? theme.colors.text.primary
                        : 'rgba(255,255,255,0.5)',
                    },
                  ]}
                />
              ))}
            </View>
          )}

          {/* Heart animation overlay */}
          {showHeartAnimation && (
            <Animated.View style={[styles.heartOverlay, heartAnimatedStyle]}>
              <Heart size={80} color="#fff" fill="#fff" />
            </Animated.View>
          )}

          {/* Gradient overlay at bottom */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.3)']}
            style={styles.imageGradient}
          />

          {/* View count badge */}
          {loreLog.view_count !== undefined && (
            <View style={styles.viewCountBadge}>
              <Eye size={12} color="#fff" />
              <Text style={styles.viewCountText}>
                {loreLog.view_count > 1000 
                  ? `${(loreLog.view_count / 1000).toFixed(1)}k` 
                  : loreLog.view_count}
              </Text>
            </View>
          )}
        </Pressable>
      )}

      {/* Content */}
      <View style={styles.contentSection}>
        <Text
          style={[
            styles.content,
            {
              fontFamily: theme.fontFamily.regular,
              color: theme.colors.text.primary,
            },
          ]}
        >
          {displayContent}
          {isContentLong && !showFullContent && '...'}
        </Text>
        
        {isContentLong && (
          <TouchableOpacity onPress={() => setShowFullContent(!showFullContent)}>
            <Text
              style={[
                styles.readMore,
                {
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.tertiary,
                },
              ]}
            >
              {showFullContent ? 'Show less' : 'Read more'}
            </Text>
          </TouchableOpacity>
        )}

        {/* Location */}
        {loreLog.location && (
          <View style={styles.locationRow}>
            <MapPin size={14} color={theme.colors.text.tertiary} />
            <Text
              style={[
                styles.locationText,
                {
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.tertiary,
                },
              ]}
            >
              {loreLog.location}
            </Text>
          </View>
        )}
      </View>

      {/* Action Bar */}
      <View style={[styles.actionBar, { borderTopColor: theme.colors.border.primary }]}>
        <View style={styles.leftActions}>
          <Animated.View style={likeAnimatedStyle}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleLikePress}
              activeOpacity={0.7}
            >
              <Heart
                size={22}
                color={isLiked ? theme.colors.accent.error : theme.colors.text.secondary}
                fill={isLiked ? theme.colors.accent.error : 'transparent'}
              />
              {likesCount > 0 && (
                <Text
                  style={[
                    styles.actionCount,
                    {
                      fontFamily: theme.fontFamily.medium,
                      color: isLiked ? theme.colors.accent.error : theme.colors.text.secondary,
                    },
                  ]}
                >
                  {likesCount}
                </Text>
              )}
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={onComment}
            activeOpacity={0.7}
          >
            <MessageCircle size={22} color={theme.colors.text.secondary} />
            {commentsCount > 0 && (
              <Text
                style={[
                  styles.actionCount,
                  {
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.text.secondary,
                  },
                ]}
              >
                {commentsCount}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleShare}
            activeOpacity={0.7}
          >
            <Share2 size={20} color={theme.colors.text.secondary} />
          </TouchableOpacity>
        </View>

        <Animated.View style={bookmarkAnimatedStyle}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleBookmarkPress}
            activeOpacity={0.7}
          >
            <Bookmark
              size={22}
              color={isBookmarked ? theme.colors.silver.primary : theme.colors.text.secondary}
              fill={isBookmarked ? theme.colors.silver.primary : 'transparent'}
            />
          </TouchableOpacity>
        </Animated.View>
      </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: CARD_PADDING,
    paddingBottom: 12,
  },
  authorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'rgba(192, 192, 192, 0.3)',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#1A1A1A',
  },
  authorInfo: {
    marginLeft: 12,
    flex: 1,
  },
  authorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorName: {
    fontSize: 15,
  },
  verifiedBadge: {
    marginLeft: 4,
  },
  crownBadge: {
    marginLeft: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  timestamp: {
    fontSize: 12,
    marginLeft: 4,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    marginHorizontal: 6,
  },
  questTitle: {
    fontSize: 12,
    flex: 1,
  },
  moreButton: {
    padding: 8,
    marginRight: -8,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: IMAGE_HEIGHT,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  paginationContainer: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  paginationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  heartOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  viewCountBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  viewCountText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  contentSection: {
    padding: CARD_PADDING,
    paddingTop: 12,
  },
  content: {
    fontSize: 15,
    lineHeight: 22,
  },
  readMore: {
    marginTop: 4,
    fontSize: 14,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 4,
  },
  locationText: {
    fontSize: 13,
  },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: CARD_PADDING,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 4,
  },
  actionCount: {
    fontSize: 14,
  },
});
