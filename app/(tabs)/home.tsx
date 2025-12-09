// app/(tabs)/home.tsx
// Main Home Screen with enhanced UI/UX
import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Image,
  Dimensions,
  Share,
  Pressable,
  Alert,
  Platform,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
  useAnimatedScrollHandler,
  interpolate,
  Extrapolation,
  FadeIn,
  FadeInDown,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import {
  Search,
  Bell,
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  MapPin,
  Clock,
  MoreHorizontal,
  Crown,
  Verified,
  Play,
  Flame,
  Trophy,
  Zap,
  Users,
  Eye,
  ChevronRight,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { formatDistanceToNow } from 'date-fns';

// Components
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import SearchModal from '@/components/SearchModal';
import CommentsModal from '@/components/CommentsModal';
import { SkeletonList, SkeletonLoreLogCard } from '@/components/Skeleton';

// Hooks
import { useRealtimeLikesComments, useRealtimeNotifications } from '@/hooks/useRealtimeUpdates';
import { notificationService } from '@/services/notificationService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 32;

export default function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // State
  const [activeTab, setActiveTab] = useState<'for-you' | 'following'>('for-you');
  const [searchVisible, setSearchVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [commentsModal, setCommentsModal] = useState<{ visible: boolean; itemId: string; itemType: 'lore' | 'quest' }>({
    visible: false,
    itemId: '',
    itemType: 'lore'
  });
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [bookmarkedPosts, setBookmarkedPosts] = useState<Set<string>>(new Set());

  // Animation values
  const scrollY = useSharedValue(0);

  // Double tap detection
  const lastTap = useRef<{ [key: string]: number }>({});

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  // Enable real-time updates for likes and comments
  useRealtimeLikesComments(true);

  // Enable real-time notifications
  useRealtimeNotifications(user?.id, !!user?.id);

  // Fetch unread notification count
  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['unread-count', user?.id],
    queryFn: () => notificationService.getUnreadCount(user!.id),
    enabled: !!user?.id,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Fetch user profile
  const { data: userProfile } = useQuery({
    queryKey: ['user-profile', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();
      return data;
    },
    enabled: !!user?.id,
  });

  // Fetch followed users
  const { data: followedUsers = [] } = useQuery({
    queryKey: ['followed-users', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_follows')
        .select('following_id')
        .eq('follower_id', user?.id);
      if (error) throw error;
      return data.map((follow) => follow.following_id);
    },
    enabled: !!user?.id,
  });

  // Fetch stories
  const { data: stories = [] } = useQuery({
    queryKey: ['stories', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lore_logs')
        .select('id, image_url, created_at, author_id')
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) {
        console.error('Error fetching stories:', error);
        return [];
      }

      if (!data || data.length === 0) return [];

      // Get unique author IDs
      const authorIds = [...new Set(data.map((log: any) => log.author_id))];

      // Fetch author profiles
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url')
        .in('id', authorIds);

      if (profileError) {
        console.error('Error fetching profiles:', profileError);
        return [];
      }

      // Create profile map
      const profileMap = new Map();
      profiles?.forEach((profile: any) => {
        profileMap.set(profile.id, profile);
      });

      // Create user map for stories
      const userMap = new Map();
      data?.forEach((log: any) => {
        const profile = profileMap.get(log.author_id);
        if (profile && !userMap.has(profile.id)) {
          userMap.set(profile.id, {
            id: log.id,
            user: profile,
            hasUnseenStory: true,
            previewImage: log.image_url,
          });
        }
      });

      return Array.from(userMap.values());
    },
  });

  // Fetch feed items
  const { data: feedItems = [], refetch, isLoading } = useQuery({
    queryKey: ['home-feed', activeTab, followedUsers],
    queryFn: async () => {
      // Fetch quests
      const questQuery = supabase
        .from('quests')
        .select(`*, profiles!author_id(id, full_name, avatar_url, subscription_tier)`);

      if (activeTab === 'following' && followedUsers.length > 0) {
        questQuery.in('author_id', followedUsers);
      }

      const { data: quests = [] } = await questQuery
        .order('created_at', { ascending: false })
        .limit(15);

      // Fetch lore logs
      const loreQuery = supabase
        .from('lore_logs')
        .select(`
          *,
          quests!quest_id (id, title, image_url),
          profiles!author_id (id, full_name, avatar_url, subscription_tier)
        `);

      if (activeTab === 'following' && followedUsers.length > 0) {
        loreQuery.in('author_id', followedUsers);
      }

      const { data: logs = [] } = await loreQuery
        .order('created_at', { ascending: false })
        .limit(25);

      // Combine and sort
      const combined = [
        ...quests.map((q: any) => ({
          ...q,
          itemType: 'quest',
          author: Array.isArray(q.profiles) ? q.profiles[0] : q.profiles,
        })).filter((q: any) => q.author),
        ...logs.map((l: any) => ({
          ...l,
          itemType: 'lore',
          author: Array.isArray(l.profiles) ? l.profiles[0] : l.profiles,
          quest: Array.isArray(l.quests) ? l.quests[0] : l.quests,
        })).filter((l: any) => l.author),
      ].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      // Fetch likes and comments counts for lore logs
      const loreLogIds = combined
        .filter(item => item.itemType === 'lore')
        .map(item => item.id);

      if (loreLogIds.length > 0) {
        console.log('[Home Feed] Fetching likes/comments for lore logs:', loreLogIds);

        // Get like counts
        const { data: likeCounts, error: likeError } = await supabase
          .from('lore_log_likes')
          .select('lore_log_id')
          .in('lore_log_id', loreLogIds);

        if (likeError) {
          console.error('[Home Feed] Error fetching likes:', likeError);
        } else {
          console.log('[Home Feed] Fetched likes:', likeCounts?.length);
        }

        // Get comment counts
        const { data: commentCounts, error: commentError } = await supabase
          .from('lore_log_comments')
          .select('lore_log_id')
          .in('lore_log_id', loreLogIds);

        if (commentError) {
          console.error('[Home Feed] Error fetching comments:', commentError);
        } else {
          console.log('[Home Feed] Fetched comments:', commentCounts?.length);
        }

        // Get user's likes if authenticated
        let userLikes: string[] = [];
        if (user?.id) {
          const { data: userLikeData, error: userLikeError } = await supabase
            .from('lore_log_likes')
            .select('lore_log_id')
            .in('lore_log_id', loreLogIds)
            .eq('user_id', user.id);

          if (userLikeError) {
            console.error('[Home Feed] Error fetching user likes:', userLikeError);
          } else {
            userLikes = (userLikeData || []).map((like: any) => like.lore_log_id);
            console.log('[Home Feed] User has liked:', userLikes.length, 'posts');
          }
        }

        // Create count maps
        const likeCountMap = new Map<string, number>();
        const commentCountMap = new Map<string, number>();

        likeCounts?.forEach((like: any) => {
          likeCountMap.set(like.lore_log_id, (likeCountMap.get(like.lore_log_id) || 0) + 1);
        });

        commentCounts?.forEach((comment: any) => {
          commentCountMap.set(comment.lore_log_id, (commentCountMap.get(comment.lore_log_id) || 0) + 1);
        });

        console.log('[Home Feed] Like count map:', Object.fromEntries(likeCountMap));
        console.log('[Home Feed] Comment count map:', Object.fromEntries(commentCountMap));

        // Add counts to items
        combined.forEach((item: any) => {
          if (item.itemType === 'lore') {
            item.likeCount = likeCountMap.get(item.id) || 0;
            item.commentCount = commentCountMap.get(item.id) || 0;
            item.isLikedByUser = userLikes.includes(item.id);
            console.log(`[Home Feed] Lore log ${item.id}: ${item.likeCount} likes, ${item.commentCount} comments, liked: ${item.isLikedByUser}`);
          }
        });
      }

      // Fetch likes for quests
      const questIds = combined
        .filter(item => item.itemType === 'quest')
        .map(item => item.id);

      if (questIds.length > 0) {
        console.log('[Home Feed] Fetching likes for quests:', questIds);

        // Get quest like counts
        const { data: questLikeCounts, error: questLikeError } = await supabase
          .from('quest_likes')
          .select('quest_id')
          .in('quest_id', questIds);

        if (questLikeError) {
          console.error('[Home Feed] Error fetching quest likes:', questLikeError);
        } else {
          console.log('[Home Feed] Fetched quest likes:', questLikeCounts?.length);
        }

        // Get user's quest likes if authenticated
        let userQuestLikes: string[] = [];
        if (user?.id) {
          console.log('[Home Feed] Fetching user quest likes for user:', user.id, 'questIds:', questIds);
          const { data: userQuestLikeData, error: userQuestLikeError } = await supabase
            .from('quest_likes')
            .select('quest_id')
            .in('quest_id', questIds)
            .eq('user_id', user.id);

          if (userQuestLikeError) {
            console.error('[Home Feed] Error fetching user quest likes:', userQuestLikeError);
          } else {
            userQuestLikes = (userQuestLikeData || []).map((like: any) => like.quest_id);
            console.log('[Home Feed] User quest likes data:', userQuestLikeData);
            console.log('[Home Feed] User has liked quests:', userQuestLikes.length, 'IDs:', userQuestLikes);
          }
        } else {
          console.log('[Home Feed] No user logged in, skipping user quest likes fetch');
        }

        // Create quest like count map
        const questLikeCountMap = new Map<string, number>();
        questLikeCounts?.forEach((like: any) => {
          questLikeCountMap.set(like.quest_id, (questLikeCountMap.get(like.quest_id) || 0) + 1);
        });

        // Add counts to quest items
        combined.forEach((item: any) => {
          if (item.itemType === 'quest') {
            item.likeCount = questLikeCountMap.get(item.id) || 0;
            item.isLikedByUser = userQuestLikes.includes(item.id);
            console.log(`[Home Feed] Quest ${item.id}: ${item.likeCount} likes, liked: ${item.isLikedByUser}`);
          }
        });
      }

      return combined;
    },
  });

  // Like mutation for lore logs
  const likeMutation = useMutation({
    mutationFn: async ({ postId, isCurrentlyLiked }: { postId: string; isCurrentlyLiked: boolean }) => {
      if (!user?.id) {
        throw new Error('You must be logged in to like posts');
      }

      // First check actual like status from database
      const { data: existingLike } = await supabase
        .from('lore_log_likes')
        .select('id')
        .eq('lore_log_id', postId)
        .eq('user_id', user.id)
        .maybeSingle();

      const actuallyLiked = !!existingLike;
      console.log(`[Like] DB check - Actually liked: ${actuallyLiked}, UI thinks: ${isCurrentlyLiked}`);

      if (actuallyLiked) {
        // Already liked, so unlike
        const { error } = await supabase
          .from('lore_log_likes')
          .delete()
          .eq('lore_log_id', postId)
          .eq('user_id', user.id);

        if (error) {
          console.error('[Like] Error unliking:', error);
          throw error;
        }
        console.log('[Like] Successfully unliked');
        return { postId, wasLiked: true, nowLiked: false };
      } else {
        // Not liked, so like
        const { error } = await supabase
          .from('lore_log_likes')
          .insert({ lore_log_id: postId, user_id: user.id });

        if (error) {
          if (error.code === '23505') {
            console.log('[Like] Already liked (duplicate key), treating as success');
            return { postId, wasLiked: false, nowLiked: true };
          }
          console.error('[Like] Error liking:', error);
          throw error;
        }
        console.log('[Like] Successfully liked');
        return { postId, wasLiked: false, nowLiked: true };
      }
    },
    onSuccess: (result) => {
      // Update state based on actual result from database
      setLikedPosts((prev) => {
        const newSet = new Set(prev);
        result.nowLiked ? newSet.add(result.postId) : newSet.delete(result.postId);
        return newSet;
      });

      // Update feed data
      queryClient.setQueriesData({ queryKey: ['home-feed'], exact: false }, (old: any[] | undefined) => {
        if (!old) return old;
        return old.map((item: any) => {
          if (item.id === result.postId && item.itemType === 'lore') {
            const currentCount = item.likeCount || 0;
            let newCount = currentCount;
            if (result.nowLiked && !result.wasLiked) {
              newCount = currentCount + 1;
            } else if (!result.nowLiked && result.wasLiked) {
              newCount = Math.max(0, currentCount - 1);
            }
            return {
              ...item,
              likeCount: newCount,
              isLikedByUser: result.nowLiked,
            };
          }
          return item;
        });
      });

      // Refetch to ensure sync
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['home-feed'], exact: false });
      }, 300);
    },
    onError: (error: any) => {
      console.error('[Like] Mutation error:', error);
      const errorMessage = error?.message || 'Failed to update like. Please try again.';
      if (Platform.OS === 'web') {
        console.error('Like error:', errorMessage);
      } else {
        Alert.alert('Error', errorMessage);
      }
      queryClient.invalidateQueries({ queryKey: ['home-feed'], exact: false });
    },
  });

  // Quest like mutation
  const questLikeMutation = useMutation({
    mutationFn: async ({ questId, isCurrentlyLiked }: { questId: string; isCurrentlyLiked: boolean }) => {
      if (!user?.id) {
        throw new Error('You must be logged in to like quests');
      }

      // First check actual like status from database
      const { data: existingLike } = await supabase
        .from('quest_likes')
        .select('id')
        .eq('quest_id', questId)
        .eq('user_id', user.id)
        .maybeSingle();

      const actuallyLiked = !!existingLike;
      console.log(`[Quest Like] DB check - Actually liked: ${actuallyLiked}, UI thinks: ${isCurrentlyLiked}`);

      if (actuallyLiked) {
        // Already liked, so unlike
        const { error } = await supabase
          .from('quest_likes')
          .delete()
          .eq('quest_id', questId)
          .eq('user_id', user.id);

        if (error) {
          console.error('[Quest Like] Error unliking:', error);
          throw error;
        }
        console.log('[Quest Like] Successfully unliked');
        return { questId, wasLiked: true, nowLiked: false };
      } else {
        // Not liked, so like
        const { error } = await supabase
          .from('quest_likes')
          .insert({ quest_id: questId, user_id: user.id });

        if (error) {
          // Handle duplicate key error gracefully
          if (error.code === '23505') {
            console.log('[Quest Like] Already liked (duplicate key), treating as success');
            return { questId, wasLiked: false, nowLiked: true };
          }
          console.error('[Quest Like] Error liking:', error);
          throw error;
        }
        console.log('[Quest Like] Successfully liked');
        return { questId, wasLiked: false, nowLiked: true };
      }
    },
    onSuccess: (result) => {
      // Update state based on actual result from database
      setLikedPosts((prev) => {
        const newSet = new Set(prev);
        result.nowLiked ? newSet.add(result.questId) : newSet.delete(result.questId);
        return newSet;
      });

      // Update feed data
      queryClient.setQueriesData({ queryKey: ['home-feed'], exact: false }, (old: any[] | undefined) => {
        if (!old) return old;
        return old.map((item: any) => {
          if (item.id === result.questId && item.itemType === 'quest') {
            const currentCount = item.likeCount || 0;
            let newCount = currentCount;
            if (result.nowLiked && !result.wasLiked) {
              newCount = currentCount + 1;
            } else if (!result.nowLiked && result.wasLiked) {
              newCount = Math.max(0, currentCount - 1);
            }
            return {
              ...item,
              likeCount: newCount,
              isLikedByUser: result.nowLiked,
            };
          }
          return item;
        });
      });

      // Refetch to ensure sync
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['home-feed'], exact: false });
      }, 300);
    },
    onError: (error: any) => {
      console.error('[Quest Like] Mutation error:', error);
      // Show error to user
      const errorMessage = error?.message || 'Failed to update like. Please try again.';
      if (Platform.OS === 'web') {
        console.error('Quest like error:', errorMessage);
      } else {
        Alert.alert('Error', errorMessage);
      }
      // Refetch to get correct state
      queryClient.invalidateQueries({ queryKey: ['home-feed'], exact: false });
    },
  });

  // Sync liked posts from feed data
  React.useEffect(() => {
    if (feedItems.length > 0) {
      const newLikedPosts = new Set<string>();
      feedItems.forEach((item: any) => {
        if (item.isLikedByUser) {
          newLikedPosts.add(item.id);
        }
      });
      setLikedPosts(newLikedPosts);
    }
  }, [feedItems]);

  // Bookmark mutation
  const bookmarkMutation = useMutation({
    mutationFn: async ({ postId, type }: { postId: string; type: string }) => {
      const isBookmarked = bookmarkedPosts.has(postId);
      if (isBookmarked) {
        await supabase.from('bucket_list').delete()
          .eq('quest_id', postId).eq('user_id', user?.id);
      } else {
        await supabase.from('bucket_list')
          .insert({ quest_id: postId, user_id: user?.id });
      }
      return { postId, isBookmarked };
    },
    onSuccess: ({ postId, isBookmarked }) => {
      setBookmarkedPosts((prev) => {
        const newSet = new Set(prev);
        isBookmarked ? newSet.delete(postId) : newSet.add(postId);
        return newSet;
      });
      queryClient.invalidateQueries({ queryKey: ['saved-quests'] });
    },
  });

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleDoubleTap = useCallback((postId: string, itemType: string, isCurrentlyLiked: boolean) => {
    const now = Date.now();
    if (now - (lastTap.current[postId] || 0) < 300) {
      if (!isCurrentlyLiked) {
        if (itemType === 'quest') {
          questLikeMutation.mutate({ questId: postId, isCurrentlyLiked: false });
        } else {
          likeMutation.mutate({ postId, isCurrentlyLiked: false });
        }
      }
    }
    lastTap.current[postId] = now;
  }, [likeMutation, questLikeMutation]);

  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: false });
    } catch {
      return 'Recently';
    }
  };

  const navigateToProfile = (userId: string) => {
    if (userId === user?.id) {
      router.push('/(tabs)/profile');
    } else {
      router.push(`/user/${userId}`);
    }
  };

  const handleShare = async (item: any) => {
    try {
      await Share.share({
        message: `Check out "${item.title || item.content?.slice(0, 50)}..." on ARC`,
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  return (
    <SafeAreaWrapper>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.greeting, {
              fontFamily: theme.fontFamily.regular,
              color: theme.colors.text.tertiary
            }]}>
              {getGreeting()}, {userProfile?.full_name?.split(' ')[0] || 'Adventurer'}
            </Text>
            <Text style={[styles.headerTitle, {
              fontFamily: theme.fontFamily.titleBold,
              color: theme.colors.text.primary
            }]}>
              Your Arc
            </Text>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: theme.colors.background.secondary }]}
              onPress={() => setSearchVisible(true)}
            >
              <Search size={20} color={theme.colors.text.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: theme.colors.background.secondary }]}
              onPress={() => router.push('/notifications' as any)}
            >
              <Bell size={20} color={theme.colors.text.primary} />
              {unreadCount > 0 && (
                <View style={[styles.badge, { backgroundColor: theme.colors.accent.error }]}>
                  <Text style={styles.badgeText}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {(['for-you', 'following'] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tab,
                activeTab === tab && styles.activeTab,
                activeTab === tab && { borderColor: theme.colors.silver.primary }
              ]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[
                styles.tabText,
                {
                  fontFamily: theme.fontFamily.medium,
                  color: activeTab === tab ? theme.colors.text.primary : theme.colors.text.muted
                }
              ]}>
                {tab === 'for-you' ? 'For You' : 'Following'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.silver.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Stories */}
        {stories.length > 0 && (
          <Animated.View entering={FadeIn.delay(100)}>
            <Animated.ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.storiesContainer}
            >
              {/* Add Story */}
              <TouchableOpacity
                style={styles.storyItem}
                onPress={() => router.push('/(tabs)/quests')}
              >
                <LinearGradient
                  colors={[theme.colors.background.tertiary, theme.colors.background.secondary]}
                  style={styles.addStoryRing}
                >
                  <Image
                    source={{ uri: userProfile?.avatar_url || 'https://via.placeholder.com/60' }}
                    style={styles.storyAvatar}
                  />
                  <View style={[styles.addIcon, { backgroundColor: theme.colors.silver.primary }]}>
                    <Text style={styles.addIconText}>+</Text>
                  </View>
                </LinearGradient>
                <Text style={[styles.storyName, {
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.secondary
                }]}>
                  Add
                </Text>
              </TouchableOpacity>

              {stories.map((story: any) => (
                <TouchableOpacity
                  key={story.id}
                  style={styles.storyItem}
                  onPress={() => navigateToProfile(story.user.id)}
                >
                  <LinearGradient
                    colors={story.hasUnseenStory
                      ? ['#C0C0C0', '#808080', '#C0C0C0']
                      : [theme.colors.border.secondary, theme.colors.border.secondary]
                    }
                    style={styles.storyRing}
                  >
                    <Image
                      source={{ uri: story.user.avatar_url || 'https://via.placeholder.com/60' }}
                      style={styles.storyAvatar}
                    />
                  </LinearGradient>
                  <Text
                    style={[styles.storyName, {
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary
                    }]}
                    numberOfLines={1}
                  >
                    {story.user.full_name?.split(' ')[0] || 'User'}
                  </Text>
                </TouchableOpacity>
              ))}
            </Animated.ScrollView>
          </Animated.View>
        )}

        {/* Quick Actions */}
        <Animated.View entering={FadeIn.delay(200)} style={styles.quickActions}>
          <Animated.ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.actionsContainer}
          >
            {quickActions.map((action, index) => (
              <TouchableOpacity
                key={action.id}
                style={styles.actionItem}
                onPress={() => router.push(action.route as any)}
              >
                <LinearGradient
                  colors={action.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.actionIcon}
                >
                  <action.icon size={22} color="#fff" />
                </LinearGradient>
                <Text style={[styles.actionLabel, {
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.secondary
                }]}>
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </Animated.ScrollView>
        </Animated.View>

        {/* Feed Section */}
        <View style={styles.feedSection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, {
              fontFamily: theme.fontFamily.titleBold,
              color: theme.colors.text.primary
            }]}>
              {activeTab === 'for-you' ? 'Discover' : 'Updates'}
            </Text>
          </View>

          {isLoading ? (
            <SkeletonList count={3} ItemSkeleton={SkeletonLoreLogCard} />
          ) : feedItems.length === 0 ? (
            <EmptyFeed
              theme={theme}
              type={activeTab}
              onAction={() => router.push('/(tabs)/quests')}
            />
          ) : (
            feedItems.map((item: any, index: number) => (
              <FeedCard
                key={item.id}
                item={item}
                index={index}
                theme={theme}
                user={user}
                isLiked={item.isLikedByUser || likedPosts.has(item.id)}
                isBookmarked={bookmarkedPosts.has(item.id)}
                likeCount={item.likeCount || 0}
                commentCount={item.commentCount || 0}
                onDoubleTap={() => handleDoubleTap(item.id, item.itemType, item.isLikedByUser || likedPosts.has(item.id))}
                onLike={async () => {
                  const uiShowsLiked = item.isLikedByUser || likedPosts.has(item.id);
                  console.log('[onLike] Clicked! Item type:', item.itemType, 'ID:', item.id, 'UI shows liked:', uiShowsLiked);

                  // Check actual like status from database
                  let actuallyLiked = uiShowsLiked;
                  if (user?.id) {
                    const tableName = item.itemType === 'quest' ? 'quest_likes' : 'lore_log_likes';
                    const idColumn = item.itemType === 'quest' ? 'quest_id' : 'lore_log_id';
                    const { data } = await supabase
                      .from(tableName)
                      .select('id')
                      .eq(idColumn, item.id)
                      .eq('user_id', user.id)
                      .maybeSingle();
                    actuallyLiked = !!data;
                    console.log('[onLike] DB check - Actually liked:', actuallyLiked);
                  }

                  // If already liked, show confirmation before unliking
                  if (actuallyLiked) {
                    const showConfirmation = () => {
                      if (Platform.OS === 'web') {
                        const confirmed = window.confirm('Are you sure you want to remove your like?');
                        if (confirmed) {
                          if (item.itemType === 'lore') {
                            likeMutation.mutate({ postId: item.id, isCurrentlyLiked: true });
                          } else if (item.itemType === 'quest') {
                            questLikeMutation.mutate({ questId: item.id, isCurrentlyLiked: true });
                          }
                        }
                      } else {
                        Alert.alert(
                          'Remove Like',
                          'Are you sure you want to remove your like?',
                          [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Remove',
                              style: 'destructive',
                              onPress: () => {
                                if (item.itemType === 'lore') {
                                  likeMutation.mutate({ postId: item.id, isCurrentlyLiked: true });
                                } else if (item.itemType === 'quest') {
                                  questLikeMutation.mutate({ questId: item.id, isCurrentlyLiked: true });
                                }
                              }
                            },
                          ]
                        );
                      }
                    };
                    showConfirmation();
                    return;
                  }

                  // Not liked, so like it
                  if (item.itemType === 'lore') {
                    console.log('[onLike] Calling likeMutation for lore log');
                    likeMutation.mutate({ postId: item.id, isCurrentlyLiked: false });
                  } else if (item.itemType === 'quest') {
                    console.log('[onLike] Calling questLikeMutation for quest');
                    questLikeMutation.mutate({ questId: item.id, isCurrentlyLiked: false });
                  }
                }}
                onBookmark={() => bookmarkMutation.mutate({ postId: item.id, type: item.itemType })}
                onShare={() => handleShare(item)}
                onProfilePress={() => navigateToProfile(item.author?.id)}
                onPress={() => {
                  if (item.itemType === 'quest') {
                    router.push(`/quest/${item.id}`);
                  } else if (item.quest?.id) {
                    router.push(`/quest/${item.quest.id}`);
                  }
                }}
                onComment={() => {
                  if (item.itemType === 'lore') {
                    setCommentsModal({ visible: true, itemId: item.id, itemType: 'lore' });
                  } else if (item.itemType === 'quest') {
                    // For quests, navigate to feed since quest comments aren't implemented yet
                    router.push(`/quest/${item.id}/feed`);
                  }
                }}
                formatTime={formatTime}
              />
            ))
          )}
        </View>

        <View style={{ height: 100 }} />
      </Animated.ScrollView>

      <SearchModal visible={searchVisible} onClose={() => setSearchVisible(false)} />
      <CommentsModal
        visible={commentsModal.visible}
        onClose={() => setCommentsModal({ visible: false, itemId: '', itemType: 'lore' })}
        itemId={commentsModal.itemId}
        itemType={commentsModal.itemType}
      />
    </SafeAreaWrapper>
  );
}

// Helper function for greeting
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

// Quick actions data
const quickActions = [
  { id: 'explore', label: 'Explore', icon: Zap, gradient: ['#667eea', '#764ba2'], route: '/(tabs)/quests' },
  { id: 'trending', label: 'Trending', icon: Flame, gradient: ['#f093fb', '#f5576c'], route: '/(tabs)/quests' },
  { id: 'nearby', label: 'Nearby', icon: MapPin, gradient: ['#4facfe', '#00f2fe'], route: '/(tabs)/quests' },
  { id: 'leaders', label: 'Leaders', icon: Trophy, gradient: ['#fa709a', '#fee140'], route: '/(tabs)/quests' },
  { id: 'community', label: 'Community', icon: Users, gradient: ['#a8edea', '#fed6e3'], route: '/(tabs)/quests' },
];


// Feed Card Component
interface FeedCardProps {
  item: any;
  index: number;
  theme: any;
  user: any;
  isLiked: boolean;
  isBookmarked: boolean;
  likeCount: number;
  commentCount: number;
  onDoubleTap: () => void;
  onLike: () => void;
  onBookmark: () => void;
  onShare: () => void;
  onProfilePress: () => void;
  onPress: () => void;
  onComment: () => void;
  formatTime: (date: string) => string;
}

function FeedCard({
  item,
  index,
  theme,
  user,
  isLiked,
  isBookmarked,
  likeCount,
  commentCount,
  onDoubleTap,
  onLike,
  onBookmark,
  onShare,
  onProfilePress,
  onPress,
  onComment,
  formatTime,
}: FeedCardProps) {
  const likeScale = useSharedValue(1);
  const bookmarkScale = useSharedValue(1);
  const [showHeart, setShowHeart] = useState(false);

  // Debug log for isLiked
  console.log(`[FeedCard] Item ${item.id} isLiked:`, isLiked, 'likeCount:', likeCount);

  const handleLike = () => {
    likeScale.value = withSequence(
      withSpring(1.3, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );
    onLike();
  };

  const handleBookmark = () => {
    bookmarkScale.value = withSequence(
      withSpring(1.3, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );
    onBookmark();
  };

  const handleDoubleTap = () => {
    if (!isLiked) {
      setShowHeart(true);
      setTimeout(() => setShowHeart(false), 1000);
      onLike();
    }
  };

  const likeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: likeScale.value }],
  }));

  const bookmarkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bookmarkScale.value }],
  }));

  const isQuest = item.itemType === 'quest';
  const imageUrl = item.image_url;
  const isPremium = item.author?.subscription_tier === 'premium';

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 50).springify()}
      style={[styles.card, { backgroundColor: theme.colors.background.secondary }]}
    >
      {/* Card Header */}
      <View style={styles.cardHeader}>
        <TouchableOpacity style={styles.authorRow} onPress={onProfilePress}>
          <View style={styles.avatarWrapper}>
            <Image
              source={{ uri: item.author?.avatar_url || 'https://via.placeholder.com/44' }}
              style={styles.cardAvatar}
            />
            {isPremium && (
              <View style={[styles.premiumDot, { backgroundColor: theme.colors.silver.primary }]} />
            )}
          </View>
          <View style={styles.authorInfo}>
            <View style={styles.authorNameRow}>
              <Text style={[styles.authorName, {
                fontFamily: theme.fontFamily.bold,
                color: theme.colors.text.primary
              }]}>
                {user?.id === item.author?.id ? 'You' : item.author?.full_name || 'Unknown'}
              </Text>
              {isPremium && <Crown size={14} color={theme.colors.silver.primary} style={{ marginLeft: 4 }} />}
            </View>
            <View style={styles.metaRow}>
              <Clock size={11} color={theme.colors.text.muted} />
              <Text style={[styles.metaText, {
                fontFamily: theme.fontFamily.regular,
                color: theme.colors.text.muted
              }]}>
                {formatTime(item.created_at)}
              </Text>
              {!isQuest && item.quest && (
                <>
                  <View style={[styles.dot, { backgroundColor: theme.colors.text.muted }]} />
                  <Text style={[styles.questLink, {
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.silver.primary
                  }]} numberOfLines={1}>
                    {item.quest.title}
                  </Text>
                </>
              )}
            </View>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.moreBtn}>
          <MoreHorizontal size={20} color={theme.colors.text.muted} />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <Pressable onPress={onDoubleTap}>
        {imageUrl && (
          <View style={styles.imageWrapper}>
            <Image source={{ uri: imageUrl }} style={styles.cardImage} resizeMode="cover" />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.5)']}
              style={styles.imageOverlay}
            />
            {isQuest && (
              <View style={[styles.questBadge, { backgroundColor: getQuestTypeColor(item.type) }]}>
                <Text style={styles.questBadgeText}>{item.type || 'Quest'}</Text>
              </View>
            )}
            {showHeart && (
              <Animated.View style={styles.heartOverlay}>
                <Heart size={80} color="#fff" fill="#fff" />
              </Animated.View>
            )}
          </View>
        )}

        <View style={styles.cardContent}>
          {isQuest ? (
            <>
              <Text style={[styles.questTitle, {
                fontFamily: theme.fontFamily.titleBold,
                color: theme.colors.text.primary
              }]} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={[styles.questDesc, {
                fontFamily: theme.fontFamily.regular,
                color: theme.colors.text.secondary
              }]} numberOfLines={2}>
                {item.description}
              </Text>
              {item.location && (
                <View style={styles.locationRow}>
                  <MapPin size={14} color={theme.colors.text.muted} />
                  <Text style={[styles.locationText, {
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.muted
                  }]}>
                    {item.location}
                  </Text>
                </View>
              )}
            </>
          ) : (
            <>
              <Text style={[styles.loreContent, {
                fontFamily: theme.fontFamily.regular,
                color: theme.colors.text.primary
              }]} numberOfLines={4}>
                {item.content}
              </Text>
              {item.location && (
                <View style={styles.locationRow}>
                  <MapPin size={14} color={theme.colors.text.muted} />
                  <Text style={[styles.locationText, {
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.muted
                  }]}>
                    {item.location}
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
      </Pressable>

      {/* Actions */}
      <View style={[styles.cardActions, { borderTopColor: theme.colors.border.primary }]}>
        <View style={styles.leftActions}>
          <Animated.View style={likeStyle}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={handleLike}
              activeOpacity={0.7}
            >
              <Heart
                size={22}
                color={isLiked ? theme.colors.accent.error : theme.colors.text.secondary}
                fill={isLiked ? theme.colors.accent.error : 'transparent'}
              />
              <Text style={[styles.actionCount, {
                color: isLiked ? theme.colors.accent.error : theme.colors.text.secondary
              }]}>
                {likeCount}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity style={styles.actionBtn} onPress={onComment}>
            <MessageCircle size={22} color={theme.colors.text.secondary} />
            <Text style={[styles.actionCount, { color: theme.colors.text.secondary }]}>
              {commentCount}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={onShare}>
            <Share2 size={20} color={theme.colors.text.secondary} />
          </TouchableOpacity>
        </View>

        <Animated.View style={bookmarkStyle}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleBookmark}>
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

// Empty Feed Component
function EmptyFeed({ theme, type, onAction }: { theme: any; type: string; onAction: () => void }) {
  return (
    <View style={styles.emptyContainer}>
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.emptyIcon}
      >
        <Zap size={32} color="#fff" />
      </LinearGradient>
      <Text style={[styles.emptyTitle, {
        fontFamily: theme.fontFamily.titleBold,
        color: theme.colors.text.primary
      }]}>
        {type === 'following' ? 'No Updates Yet' : 'Start Your Journey'}
      </Text>
      <Text style={[styles.emptyDesc, {
        fontFamily: theme.fontFamily.regular,
        color: theme.colors.text.secondary
      }]}>
        {type === 'following'
          ? 'Follow creators to see their adventures here'
          : 'Explore quests and begin your adventure'}
      </Text>
      <TouchableOpacity
        style={[styles.emptyBtn, { backgroundColor: theme.colors.silver.primary }]}
        onPress={onAction}
      >
        <Text style={[styles.emptyBtnText, { fontFamily: theme.fontFamily.bold }]}>
          Explore Quests
        </Text>
      </TouchableOpacity>
    </View>
  );
}

// Helper function for quest type colors
function getQuestTypeColor(type?: string) {
  switch (type) {
    case 'Safe': return 'rgba(16, 185, 129, 0.9)';
    case 'Spicy': return 'rgba(245, 158, 11, 0.9)';
    case 'WTF': return 'rgba(220, 38, 38, 0.9)';
    default: return 'rgba(192, 192, 192, 0.9)';
  }
}


const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greeting: {
    fontSize: 13,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 28,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 10,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  tabs: {
    flexDirection: 'row',
    gap: 10,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  activeTab: {
    backgroundColor: 'rgba(192, 192, 192, 0.1)',
  },
  tabText: {
    fontSize: 14,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  // Stories
  storiesContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 16,
  },
  storyItem: {
    alignItems: 'center',
    width: 70,
  },
  storyRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addStoryRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(192, 192, 192, 0.5)',
  },
  storyAvatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderColor: '#0C0C0C',
  },
  addIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#0C0C0C',
  },
  addIconText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: -2,
  },
  storyName: {
    fontSize: 11,
    marginTop: 6,
    textAlign: 'center',
  },
  // Quick Actions
  quickActions: {
    marginBottom: 8,
  },
  actionsContainer: {
    paddingHorizontal: 16,
    gap: 14,
  },
  actionItem: {
    alignItems: 'center',
    width: 68,
  },
  actionIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionLabel: {
    fontSize: 11,
    marginTop: 6,
  },
  // Feed Section
  feedSection: {
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
  },
  // Card
  card: {
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarWrapper: {
    position: 'relative',
  },
  cardAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'rgba(192, 192, 192, 0.2)',
  },
  premiumDot: {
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
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 4,
  },
  metaText: {
    fontSize: 12,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    marginHorizontal: 4,
  },
  questLink: {
    fontSize: 12,
    maxWidth: 120,
  },
  moreBtn: {
    padding: 6,
  },
  // Image
  imageWrapper: {
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: 240,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  questBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  questBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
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
  // Content
  cardContent: {
    padding: 14,
    paddingTop: 10,
  },
  questTitle: {
    fontSize: 18,
    lineHeight: 24,
    marginBottom: 6,
  },
  questDesc: {
    fontSize: 14,
    lineHeight: 20,
  },
  loreContent: {
    fontSize: 15,
    lineHeight: 22,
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
  // Actions
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionBtnDisabled: {
    opacity: 0.5,
  },
  actionCount: {
    fontSize: 14,
    fontWeight: '500',
  },
  // Empty State
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  emptyBtn: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 25,
  },
  emptyBtnText: {
    fontSize: 15,
    color: '#000',
  },
});
