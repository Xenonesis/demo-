import {
  View,
  Text,
  StyleSheet,
  RefreshControl,
  Image,
  TouchableOpacity,
  Platform,
  Alert,
  Clipboard,
  Share,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  useSharedValue,
  cancelAnimation,
  withSpring,
  FadeIn,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { supabase, handleSupabaseError } from '@/lib/supabase';
import { 
  MessageCircle, 
  Bookmark, 
  Share2, 
  Search, 
  Lock, 
  Crown, 
  MoreHorizontal, 
  CreditCard as Edit3, 
  Trash2, 
  CircleCheck as CheckCircle, 
  Circle as XCircle, 
  RotateCcw, 
  Trophy,
  Heart,
  Bell,
  MapPin,
  Clock,
  Verified,
  Eye,
} from 'lucide-react-native';
import React, { useState, useCallback, useRef } from 'react';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import { useRouter } from 'expo-router';
import SearchModal from '@/components/SearchModal';
import FollowButton from '@/components/FollowButton';
import EditLoreModal from '@/components/EditLoreModal';
import LegendaryQuestCard from '@/components/LegendaryQuestCard';
import { BlurView } from 'expo-blur';
import { SkeletonList, SkeletonLoreLogCard } from '@/components/Skeleton';
import StoriesBar from '@/components/StoriesBar';
import QuickActions from '@/components/QuickActions';
import EmptyState from '@/components/EmptyState';
import { formatDistanceToNow } from 'date-fns';
import { useRealtimeLikesComments, useRealtimeNotifications } from '@/hooks/useRealtimeUpdates';

export default function FeedScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('for-you');
  const [searchVisible, setSearchVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Enable real-time updates
  useRealtimeLikesComments(true);
  useRealtimeNotifications(user?.id, !!user?.id);
  const [followedUsers, setFollowedUsers] = useState([]);
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);
  const [showMenu, setShowMenu] = useState<string | null>(null);
  const [editingLog, setEditingLog] = useState<any>(null);
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);
  const [networkError, setNetworkError] = useState<string | null>(null);

  // Get user subscription status
  const { data: userProfile } = useQuery({
    queryKey: ['user-profile', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('subscription_tier')
        .eq('id', user?.id)
        .single();
      return data;
    },
    enabled: !!user?.id,
    onError: (error) => {
      const errorInfo = handleSupabaseError(error, 'profile fetch');
      if (errorInfo.isNetworkError) {
        setNetworkError(errorInfo.message);
      }
    },
  });

  const isPremium = userProfile?.subscription_tier === 'premium';

  useQuery({
    queryKey: ['followed-users', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_follows')
        .select('following_id')
        .eq('follower_id', user?.id);
      if (error) throw error;
      const userIds = data.map(follow => follow.following_id);
      setFollowedUsers(userIds);
      return userIds;
    },
    enabled: !!user?.id,
    onError: (error) => {
      const errorInfo = handleSupabaseError(error, 'follows fetch');
      if (errorInfo.isNetworkError) {
        setNetworkError(errorInfo.message);
      }
    },
  });

  const { data: savedQuestIds = [] } = useQuery({
    queryKey: ['saved-quests', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bucket_list')
        .select('quest_id')
        .eq('user_id', user?.id);
      if (error) throw error;
      return data.map(item => item.quest_id);
    },
    enabled: !!user?.id,
    onError: (error) => {
      const errorInfo = handleSupabaseError(error, 'saved quests fetch');
      if (errorInfo.isNetworkError) {
        setNetworkError(errorInfo.message);
      }
    },
  });

  // Fetch legendary quests
  const { data: legendaryQuests = [] } = useQuery({
    queryKey: ['legendary-quests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('legendary_quests')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(3);

      if (error) throw error;
      return data;
    },
    onError: (error) => {
      const errorInfo = handleSupabaseError(error, 'legendary quests fetch');
      if (errorInfo.isNetworkError) {
        setNetworkError(errorInfo.message);
      }
    },
  });

  // Fetch both quests and lore logs for the feed
  const { data: feedItems = [], refetch, isLoading: feedLoading } = useQuery({
    queryKey: ['feed-quests', activeTab, followedUsers],
    queryFn: async () => {
      // Fetch quests
      const questQuery = supabase
        .from('quests')
        .select(`*, profiles!author_id(id, full_name, avatar_url)`);
      
      if (activeTab === 'following' && followedUsers.length > 0) {
        questQuery.in('author_id', followedUsers);
      }
      
      const { data: quests = [] } = await questQuery
        .order('created_at', { ascending: false })
        .limit(20);

      // Fetch lore logs
      const loreQuery = supabase
        .from('lore_logs')
        .select(`
          *,
          quests!quest_id (title),
          profiles!author_id (id, full_name, avatar_url)
        `);

      if (activeTab === 'following' && followedUsers.length > 0) {
        loreQuery.in('author_id', followedUsers);
      }

      const { data: logs = [] } = await loreQuery
        .order('created_at', { ascending: false })
        .limit(20);

      // Combine and sort both types of content
      const combined = [
        ...quests.map(q => ({ 
          ...q, 
          type: 'quest', 
          author: Array.isArray(q.profiles) ? q.profiles[0] : q.profiles 
        })).filter(q => q.author), // Filter out quests without authors
        ...logs.map(l => ({ 
          ...l, 
          type: 'lore', 
          author: Array.isArray(l.profiles) ? l.profiles[0] : l.profiles, 
          quest: Array.isArray(l.quests) ? l.quests[0] : l.quests 
        })).filter(l => l.author) // Filter out logs without authors
      ].sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      // Fetch likes and comments counts for lore logs
      const loreLogIds = combined
        .filter(item => item.type === 'lore')
        .map(item => item.id);

      if (loreLogIds.length > 0) {
        // Get like counts
        const { data: likeCounts } = await supabase
          .from('lore_log_likes')
          .select('lore_log_id')
          .in('lore_log_id', loreLogIds);

        // Get comment counts
        const { data: commentCounts } = await supabase
          .from('lore_log_comments')
          .select('lore_log_id')
          .in('lore_log_id', loreLogIds);

        // Get user's likes if authenticated
        let userLikes: string[] = [];
        if (user?.id) {
          const { data: userLikeData } = await supabase
            .from('lore_log_likes')
            .select('lore_log_id')
            .in('lore_log_id', loreLogIds)
            .eq('user_id', user.id);
          
          userLikes = (userLikeData || []).map((like: any) => like.lore_log_id);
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

        // Add counts to items
        combined.forEach((item: any) => {
          if (item.type === 'lore') {
            item.likeCount = likeCountMap.get(item.id) || 0;
            item.commentCount = commentCountMap.get(item.id) || 0;
            item.isLikedByUser = userLikes.includes(item.id);
          }
        });
      }

      return combined;
    },
    enabled: true,
    onError: (error) => {
      const errorInfo = handleSupabaseError(error, 'feed fetch');
      if (errorInfo.isNetworkError) {
        setNetworkError(errorInfo.message);
      }
    },
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    rotation.value = withRepeat(withTiming(360, { duration: 1500 }), -1);
    scale.value = withRepeat(
      withSequence(withTiming(1.2, { duration: 750 }), withTiming(1, { duration: 750 })),
      -1
    );
    setNetworkError(null); // Clear any previous network errors
    await refetch();
    cancelAnimation(rotation);
    cancelAnimation(scale);
    rotation.value = 0;
    scale.value = 1;
    setRefreshing(false);
  };

  const animatedStyles = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }, { scale: scale.value }],
    };
  });

  const navigateToQuest = (id) => router.push(`/quest/${id}`);
  const handleTabPress = (tab) => setActiveTab(tab);
  const toggleSearch = () => setSearchVisible(!searchVisible);

  const handleEditLog = (log: any) => {
    setEditingLog(log);
    setShowMenu(null);
  };

  const handleDeleteLog = async (logId: string) => {
    try {
      console.log('Starting delete process for log:', logId);
      console.log('User ID:', user?.id);
      
      // Perform the delete operation with author_id constraint
      const { error: deleteError, data: deleteData } = await supabase
        .from('lore_logs')
        .delete()
        .eq('id', logId)
        .eq('author_id', user?.id)
        .select();
      
      if (deleteError) {
        console.error('Supabase delete error:', deleteError);
        throw deleteError;
      }
      
      console.log('Delete operation result:', deleteData);
      
      if (!deleteData || deleteData.length === 0) {
        throw new Error('Unable to delete update. You can only delete your own updates.');
      }
      
      console.log('Delete successful, invalidating cache and refreshing...');
      
      // Close the menu immediately
      setShowMenu(null);
      
      // Invalidate all related queries to force fresh data
      await queryClient.invalidateQueries({ queryKey: ['feed-quests'] });
      await queryClient.invalidateQueries({ queryKey: ['quest-logs'] });
      
      // Force a fresh fetch
      await refetch();
      
      // Show success message
      if (Platform.OS === 'web') {
        console.log('Update deleted successfully');
      } else {
        Alert.alert('Success', 'Update deleted successfully');
      }
      
    } catch (error) {
      console.error('Error deleting log:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete update. Please try again.';
      
      if (Platform.OS === 'web') {
        alert(errorMessage);
      } else {
        Alert.alert('Error', errorMessage);
      }
    }
  };

  const confirmDelete = (logId: string) => {
    if (Platform.OS === 'web') {
      if (confirm('Are you sure you want to delete this quest update? This action cannot be undone.')) {
        handleDeleteLog(logId);
      }
    } else {
      Alert.alert(
        'Delete Update',
        'Are you sure you want to delete this quest update? This action cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Delete', 
            style: 'destructive',
            onPress: () => handleDeleteLog(logId)
          }
        ]
      );
    }
  };

  const handleModalClose = () => {
    setEditingLog(null);
    // Refresh feed after modal closes
    refetch();
  };

  const getQuestStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <Trophy size={14} color={theme.colors.accent.success} />;
      case 'abandoned':
        return <XCircle size={14} color={theme.colors.accent.error} />;
      case 'awol':
        return <RotateCcw size={14} color={theme.colors.accent.warning} />;
      case 'on_quest':
      default:
        return <RotateCcw size={14} color={theme.colors.silver.primary} />;
    }
  };

  const getQuestStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'abandoned':
        return 'Abandoned';
      case 'awol':
        return 'AWOL';
      case 'on_quest':
      default:
        return 'Active';
    }
  };

  // Navigate to user profile
  const navigateToUserProfile = (userId: string) => {
    if (userId === user?.id) {
      router.push('/(tabs)/profile');
    } else {
      router.push(`/user/${userId}`);
    }
  };

  // Format relative time
  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return 'Recently';
    }
  };

  // Stories data from recent lore logs
  const stories = feedItems
    .filter((item: any) => item.type === 'lore' && item.author)
    .slice(0, 10)
    .map((item: any) => ({
      id: item.id,
      user: {
        id: item.author.id,
        full_name: item.author.full_name || 'User',
        avatar_url: item.author.avatar_url || 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg',
      },
      hasUnseenStory: true,
    }))
    .filter((story: any, index: number, self: any[]) => 
      index === self.findIndex((s) => s.user.id === story.user.id)
    );

  return (
    <SafeAreaWrapper>
      {/* Enhanced Header */}
      <View style={styles.enhancedHeader}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.greeting, { 
              fontFamily: theme.fontFamily.regular,
              color: theme.colors.text.tertiary 
            }]}>
              Welcome back
            </Text>
            <Text style={[styles.headerTitle, { 
              fontFamily: theme.fontFamily.titleBold,
              color: theme.colors.text.primary 
            }]}>
              Follow Your Arc
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={[styles.iconButton, { backgroundColor: theme.colors.background.secondary }]} 
              onPress={toggleSearch}
            >
              <Search size={20} color={theme.colors.text.primary} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.iconButton, { backgroundColor: theme.colors.background.secondary }]}
            >
              <Bell size={20} color={theme.colors.text.primary} />
              <View style={[styles.notificationDot, { backgroundColor: theme.colors.accent.error }]} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      
      {networkError && (
        <Animated.View 
          entering={FadeIn}
          style={[styles.errorBanner, { backgroundColor: theme.colors.accent.error }]}
        >
          <Text style={[styles.errorText, { 
            fontFamily: theme.fontFamily.medium,
            color: theme.colors.background.primary
          }]}>
            {networkError}
          </Text>
        </Animated.View>
      )}
      
      {/* Enhanced Tabs */}
      <View style={styles.tabContainer}>
        {['for-you', 'following'].map(tab => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tab, 
              activeTab === tab && { 
                backgroundColor: theme.colors.background.secondary,
                borderColor: theme.colors.silver.primary,
              }
            ]}
            onPress={() => handleTabPress(tab)}
          >
            <Text
              style={{
                fontFamily: theme.fontFamily.medium,
                color: activeTab === tab ? theme.colors.text.primary : theme.colors.text.tertiary,
              }}
            >
              {tab === 'for-you' ? 'For You' : 'Following'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Animated.ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={handleRefresh}
            tintColor={theme.colors.silver.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Stories Bar */}
        {stories.length > 0 && (
          <StoriesBar
            stories={stories}
            onStoryPress={(storyId, userId) => navigateToUserProfile(userId)}
            onAddStory={() => router.push('/(tabs)/quests')}
          />
        )}

        {/* Quick Actions */}
        <QuickActions
          onExplore={() => router.push('/(tabs)/quests')}
          onAIGenerate={() => router.push('/(tabs)/quests')}
          onNearby={() => router.push('/(tabs)/quests')}
          onTrending={() => router.push('/(tabs)/quests')}
        />

        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { 
            fontFamily: theme.fontFamily.titleBold,
            color: theme.colors.text.primary 
          }]}>
            {activeTab === 'for-you' ? 'Discover' : 'From People You Follow'}
          </Text>
        </View>

        {/* Legendary Quests Section */}
        {legendaryQuests.length > 0 && (
          <View style={styles.legendarySection}>
            {legendaryQuests.map((quest) => (
              <LegendaryQuestCard key={quest.id} quest={quest} />
            ))}
          </View>
        )}

        {activeTab === 'following' && followedUsers.length === 0 ? (
          <EmptyState
            type="no-following"
            onAction={() => router.push('/(tabs)/quests')}
          />
        ) : feedLoading ? (
          <SkeletonList count={5} ItemSkeleton={SkeletonLoreLogCard} />
        ) : (
          feedItems.map((item) => item.type === 'quest' ? (
            <Animated.View 
              key={item.id} 
              entering={FadeIn.delay(100)}
              style={[styles.feedCard, { backgroundColor: theme.colors.background.secondary }]}
            >
              {/* Enhanced Header */}
              <View style={styles.feedHeader}>
                <TouchableOpacity 
                  style={styles.userInfo}
                  onPress={() => navigateToUserProfile(item.author.id)}
                >
                  <View style={styles.avatarContainer}>
                    <Image source={{ uri: item.author.avatar_url }} style={styles.avatar} />
                    <View style={[styles.onlineIndicator, { backgroundColor: theme.colors.accent.success }]} />
                  </View>
                  <View style={styles.userDetails}>
                    <View style={styles.userNameRow}>
                      <Text style={[styles.userName, { 
                        fontFamily: theme.fontFamily.bold,
                        color: theme.colors.text.primary 
                      }]}>
                        {user?.id === item.author.id ? 'You' : item.author.full_name}
                      </Text>
                      {item.author.is_verified && (
                        <Verified size={14} color={theme.colors.accent.info} style={{ marginLeft: 4 }} />
                      )}
                    </View>
                    <View style={styles.questMeta}>
                      <Clock size={12} color={theme.colors.text.tertiary} />
                      <Text style={[styles.timeAgo, { 
                        fontFamily: theme.fontFamily.regular,
                        color: theme.colors.text.tertiary 
                      }]}>{formatTime(item.created_at)}</Text>
                      {item.status && (
                        <View style={styles.statusIndicator}>
                          <View style={[styles.statusDot, { backgroundColor: theme.colors.text.tertiary }]} />
                          {getQuestStatusIcon(item.status)}
                          <Text style={[styles.statusText, { 
                            fontFamily: theme.fontFamily.regular,
                            color: theme.colors.text.tertiary 
                          }]}>
                            {getQuestStatusText(item.status)}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
                <FollowButton userId={item.author.id} />
              </View>
              
              {/* Image with gradient overlay */}
              <TouchableOpacity activeOpacity={0.95} onPress={() => navigateToQuest(item.id)}>
                {item.image_url && (
                  <View style={styles.imageContainer}>
                    <Image source={{ uri: item.image_url }} style={styles.feedImage} resizeMode="cover" />
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.4)']}
                      style={styles.imageGradient}
                    />
                    {/* Quest type badge */}
                    {item.type && (
                      <View style={[styles.typeBadge, { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
                        <Text style={styles.typeBadgeText}>{item.quest_type || 'Quest'}</Text>
                      </View>
                    )}
                  </View>
                )}
                <View style={styles.feedContent}>
                  <Text style={[styles.feedTitle, { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.text.primary 
                  }]}>{item.title}</Text>
                  <Text style={[styles.feedDescription, { 
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.secondary 
                  }]} numberOfLines={3}>
                    {item.description}
                  </Text>
                  
                  {/* Location */}
                  {item.location && (
                    <View style={styles.locationRow}>
                      <MapPin size={14} color={theme.colors.text.tertiary} />
                      <Text style={[styles.locationText, { 
                        fontFamily: theme.fontFamily.regular,
                        color: theme.colors.text.tertiary 
                      }]}>{item.location}</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
              
              {/* Action Bar */}
              <View style={[styles.actionBar, { borderTopColor: theme.colors.border.primary }]}>
                <View style={styles.leftActions}>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    disabled={item.type !== 'lore'}
                  >
                    <Heart 
                      size={22} 
                      color={item.isLikedByUser ? theme.colors.accent.error : theme.colors.text.secondary}
                      fill={item.isLikedByUser ? theme.colors.accent.error : 'transparent'}
                    />
                    <Text style={[styles.actionCount, { 
                      color: item.isLikedByUser ? theme.colors.accent.error : theme.colors.text.secondary 
                    }]}>
                      {item.likeCount || 0}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => {
                      if (item.type === 'lore' && item.quest_id) {
                        router.push(`/quest/${item.quest_id}`);
                      } else if (item.type === 'quest') {
                        router.push(`/quest/${item.id}`);
                      }
                    }}
                  >
                    <MessageCircle size={22} color={theme.colors.text.secondary} />
                    <Text style={[styles.actionCount, { color: theme.colors.text.secondary }]}>
                      {item.commentCount || 0}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => Share.share({ message: `Check out this quest: ${item.title}` })}
                  >
                    <Share2 size={20} color={theme.colors.text.secondary} />
                  </TouchableOpacity>
                </View>
                <TouchableOpacity style={styles.actionButton}>
                  <Bookmark size={22} color={theme.colors.text.secondary} />
                </TouchableOpacity>
              </View>
            </Animated.View>
          ) : (
            <View 
              key={item.id} 
              style={[
                styles.feedCard, 
                { backgroundColor: theme.colors.background.secondary }
              ]}
            >
              <View style={styles.feedHeader}>
                <TouchableOpacity 
                  style={styles.userInfo}
                  onPress={() => navigateToUserProfile(item.author?.id)}
                >
                  <Image 
                    source={{ uri: item.author?.avatar_url || 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg' }} 
                    style={styles.avatar} 
                  />
                  <View style={styles.questDetails}>
                    <Text style={[styles.userName, { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }]}>
                      {user?.id === item.author?.id ? 'You' : item.author?.full_name || 'Unknown User'}
                    </Text>
                    <Text 
                      style={[
                        styles.questTitle,
                        { 
                          fontFamily: theme.fontFamily.medium,
                          color: theme.colors.text.secondary 
                        }
                      ]}
                      numberOfLines={2}
                    >
                      Updated {item.quest?.title || 'Deleted Quest'}
                    </Text>
                  </View>
                </TouchableOpacity>
                
                <View style={styles.logActions}>
                  {item.is_paywalled && (
                    <Crown size={16} color={theme.colors.silver.primary} />
                  )}
                  
                  {/* Show edit/delete menu for log owner */}
                  {user?.id === (item.author_id || item.author?.id) && (
                    <View style={styles.menuContainer}>
                      <TouchableOpacity
                        style={styles.menuButton}
                        onPress={() => setShowMenu(showMenu === item.id ? null : item.id)}
                      >
                        <MoreHorizontal size={16} color={theme.colors.text.tertiary} />
                      </TouchableOpacity>
                      
                      {showMenu === item.id && (
                        <View 
                          style={[
                            styles.menu,
                            { backgroundColor: theme.colors.background.primary }
                          ]}
                        >
                          <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => handleEditLog(item)}
                          >
                            <Edit3 size={14} color={theme.colors.text.primary} />
                            <Text style={[styles.menuItemText, { color: theme.colors.text.primary }]}>Edit</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => confirmDelete(item.id)}
                          >
                            <Trash2 size={14} color={theme.colors.accent.error} />
                            <Text style={[styles.menuItemText, { color: theme.colors.accent.error }]}>Delete</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  )}
                  
                  <FollowButton userId={item.author?.id} />
                </View>
              </View>

              {/* Show subscriber-only badge for quest authors */}
              {item.is_paywalled && isPremium && (
                <View 
                  style={[
                    styles.subscriberBadge,
                    { backgroundColor: 'rgba(147, 51, 234, 0.1)' }
                  ]}
                >
                  <Crown size={14} color={theme.colors.silver.primary} />
                  <Text 
                    style={[
                      styles.subscriberBadgeText,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.silver.primary 
                      }
                    ]}
                  >
                    Subscribers Only
                  </Text>
                </View>
              )}

              {item.is_paywalled && !isPremium ? (
                <TouchableOpacity
                  style={[
                    styles.lockedContent
                  ]}
                  onPress={() => setShowSubscribeModal(true)}
                >
                  <BlurView intensity={Platform.OS === 'ios' ? 60 : 100} style={styles.blurOverlay}>
                    <View style={styles.blurContent}>
                      <Crown size={32} color={theme.colors.silver.primary} />
                      <Text style={[styles.blurTitle, {
                        fontFamily: theme.fontFamily.titleBold,
                        color: theme.colors.text.primary
                      }]}>
                        {followedUsers.includes(item.author?.id) ? 
                          'Subscribe to View' : 
                          'Follow & Subscribe to View'
                        }
                      </Text>
                      <Text style={[styles.blurDescription, {
                        fontFamily: theme.fontFamily.regular,
                        color: theme.colors.text.secondary
                      }]}>
                        {followedUsers.includes(item.author?.id) ?
                          'Upgrade to Arc+ to unlock premium content' :
                          'Follow this creator and upgrade to Arc+ to unlock their premium content'
                        }
                      </Text>
                    </View>
                  </BlurView>
                  <View style={[styles.loreContent, styles.blurredContent]}>
                    {item.image_url && (
                      <Image 
                        source={{ uri: item.image_url }} 
                        style={styles.loreImage}
                        resizeMode="cover"
                      />
                    )}
                    <Text style={[styles.loreText, {
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.primary
                    }]}>
                      {item.content}
                    </Text>
                    {item.location && (
                      <Text style={[styles.loreLocation, {
                        fontFamily: theme.fontFamily.regular,
                        color: theme.colors.text.tertiary
                      }]}>
                        📍 {item.location}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              ) : (
                <View style={styles.loreContent}>
                  {(item.image_url || item.media_url) && (
                    <Image 
                      source={{ uri: item.image_url || item.media_url }} 
                      style={styles.loreImage}
                      resizeMode="cover"
                      onError={(error) => {
                        console.log('Image failed to load:', {
                          error: error.nativeEvent.error,
                          imageUrl: item.image_url,
                          mediaUrl: item.media_url,
                          logId: item.id
                        });
                      }}
                    />
                  )}
                  
                  <Text style={[styles.loreText, {
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.primary
                  }]}>
                    {item.content}
                  </Text>

                  {item.location && (
                    <View style={styles.logLocation}>
                      <Text style={[styles.locationText, {
                        fontFamily: theme.fontFamily.regular,
                        color: theme.colors.text.tertiary
                      }]}>
                        📍 {item.location}
                      </Text>
                    </View>
                  )}

                  {item.url && (
                    <TouchableOpacity 
                      style={[
                        styles.urlCard,
                        { backgroundColor: theme.colors.background.tertiary }
                      ]}
                      onPress={() => {
                        // Open URL in browser
                        if (typeof window !== 'undefined') {
                          window.open(item.url, '_blank');
                        }
                      }}
                    >
                      <View style={styles.urlInfo}>
                        <Text 
                          style={[
                            styles.urlTitle,
                            { 
                              fontFamily: theme.fontFamily.medium,
                              color: theme.colors.text.primary 
                            }
                          ]}
                          numberOfLines={1}
                        >
                          {item.url_title || item.url}
                        </Text>
                        {item.url_description && (
                          <Text 
                            style={[
                              styles.urlDescription,
                              { 
                                fontFamily: theme.fontFamily.regular,
                                color: theme.colors.text.secondary 
                              }
                            ]}
                            numberOfLines={2}
                          >
                            {item.url_description}
                          </Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          ))
        )}
        <View style={{ height: 60 }} />
      </Animated.ScrollView>
      <SearchModal visible={searchVisible} onClose={toggleSearch} />
      
      <EditLoreModal
        visible={!!editingLog}
        onClose={handleModalClose}
        log={editingLog}
        onUpdate={refetch}
      />
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  contentContainer: { padding: 16, paddingTop: 0 },
  
  // Enhanced Header
  enhancedHeader: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  greeting: {
    fontSize: 13,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 26,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  
  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 18,
  },
  
  legendarySection: {
    marginBottom: 24,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 20,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
  },
  tabContainer: { 
    flexDirection: 'row', 
    paddingHorizontal: 16, 
    paddingVertical: 8, 
    gap: 8 
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  searchButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Enhanced Feed Card
  feedCard: { 
    borderRadius: 16, 
    marginBottom: 16, 
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  feedHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 16,
    paddingBottom: 12,
  },
  userInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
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
  userDetails: {
    flex: 1
  },
  userNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userName: { fontSize: 15 },
  questMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  timeAgo: { fontSize: 12, marginLeft: 4 },
  statusDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    marginHorizontal: 6,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusText: {
    fontSize: 11,
  },
  
  // Image Container
  imageContainer: {
    position: 'relative',
  },
  feedImage: { width: '100%', height: 220 },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  typeBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  
  feedContent: { padding: 16, paddingTop: 12 },
  feedTitle: { fontSize: 18, marginBottom: 6, lineHeight: 24 },
  feedDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 10,
  },
  
  // Action Bar
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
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
    fontWeight: '500',
  },
  lockedContent: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  blurOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blurContent: {
    alignItems: 'center',
    padding: 24,
    maxWidth: '80%',
  },
  blurTitle: {
    fontSize: 20,
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  blurDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    opacity: 0.8,
  },
  loreContent: {
    padding: 16,
  },
  blurredContent: {
    opacity: 0.3,
  },
  loreImage: {
    width: '100%',
    height: 200,
    borderRadius: 6,
    marginBottom: 12,
  },
  loreText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 8,
  },
  loreLocation: {
    fontSize: 14,
  },
  questDetails: {
    flex: 1, 
    flexShrink: 1,
    marginRight: 16,
    maxWidth: '60%'
  },
  questTitle: {
    fontSize: 14,
    flexWrap: 'wrap'
  },
  errorBanner: {
    padding: 12,
    marginHorizontal: 16,
    borderRadius: 8,
  },
  errorText: {
    textAlign: 'center',
  },
  subscriberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 8,
    gap: 4,
    marginHorizontal: 16,
  },
  subscriberBadgeText: {
    fontSize: 12,
  },
  logActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
    gap: 8,
  },
  menuContainer: {
    position: 'relative',
  },
  menuButton: {
    padding: 4,
  },
  menu: {
    position: 'absolute',
    top: 24,
    right: 0,
    borderRadius: 8,
    padding: 8,
    minWidth: 100,
    zIndex: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    gap: 8,
  },
  menuItemText: {
    fontSize: 14,
  },
  logLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  locationText: {
    fontSize: 14,
  },
  urlCard: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    gap: 12,
  },
  urlInfo: {
    flex: 1,
  },
  urlTitle: {
    fontSize: 14,
    marginBottom: 2,
  },
  urlDescription: {
    fontSize: 12,
    lineHeight: 16,
  },
});