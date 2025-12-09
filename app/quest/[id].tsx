import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  Share,
  StyleSheet,
  Alert,
  ScrollView, 
  Image, 
  TouchableOpacity, 
  Dimensions,
  Platform,
  ActivityIndicator
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Skeleton } from '@/components/Skeleton';
import { supabase, handleSupabaseError } from '@/lib/supabase';
import DigitalProducts from '@/components/DigitalProducts';
import QuestStatusModal from '@/components/QuestStatusModal';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { 
  useAnimatedStyle,
  withTiming,
  useSharedValue,
  runOnJS
} from 'react-native-reanimated';
import { useQuests } from '@/context/QuestContext';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { Clock, MapPin, Tag, DollarSign, Share2, MessageCircle, Heart, Calendar, Bell, Crown, CreditCard as Edit, MessageSquare, Rocket, MoreVertical, CircleCheck as CheckCircle, Circle as XCircle, RotateCcw, Trophy } from 'lucide-react-native';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import Button from '@/components/Button';
import LaunchQuestModal from '@/components/LaunchQuestModal';
import QuestCloneStats from '@/components/QuestCloneStats';

const { width } = Dimensions.get('window');

interface SubscriptionCardProps {
  onSubscribe: () => void;
}

function SubscriptionCard({ onSubscribe }: SubscriptionCardProps) {
  const theme = useTheme();
  
  return (
    <View 
      style={[
        styles.subscriptionCard,
        { backgroundColor: theme.colors.background.secondary }
      ]}
    >
      <View style={styles.subscriptionHeader}>
        <Crown size={24} color={theme.colors.silver.primary} />
        <Text 
          style={[
            styles.subscriptionTitle,
            { 
              fontFamily: theme.fontFamily.titleBold,
              color: theme.colors.text.primary 
            }
          ]}
        >
          Subscribe to Quest
        </Text>
      </View>
      
      <Text 
        style={[
          styles.subscriptionDescription,
          { 
            fontFamily: theme.fontFamily.regular,
            color: theme.colors.text.secondary 
          }
        ]}
      >
        Get exclusive updates, tips, and connect with fellow questers on this journey
      </Text>
      
      <View style={styles.subscriptionPrice}>
        <Text 
          style={[
            styles.price,
            { 
              fontFamily: theme.fontFamily.titleBold,
              color: theme.colors.text.primary 
            }
          ]}
        >
          $9.99
        </Text>
        <Text 
          style={[
            styles.period,
            { 
              fontFamily: theme.fontFamily.regular,
              color: theme.colors.text.tertiary 
            }
          ]}
        >
          /month
        </Text>
      </View>
      
      <Button
        title="Subscribe Now"
        onPress={onSubscribe}
        style={styles.subscribeButton}
      />
    </View>
  );
}

export default function QuestDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams();
  const translateX = useSharedValue(0);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const [showLaunchModal, setShowLaunchModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);

  // Fetch quest data
  const { data: quest, isLoading, error, refetch } = useQuery({
    queryKey: ['quest', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('quests')
        .select(`
          *,
          profiles!author_id (
            id,
            username,
            full_name,
            avatar_url
          )
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      return { ...data, author: data.profiles };
    },
    enabled: !!id,
  });

  // Fetch lore logs count for this quest
  const { data: loreLogsCount = 0 } = useQuery({
    queryKey: ['lore-logs-count', id],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('lore_logs')
        .select('*', { count: 'exact', head: true })
        .eq('quest_id', id);

      if (error) throw error;
      return count || 0;
    },
    enabled: !!id,
  });

  // Fetch quest like count and user's like status
  const { data: likeData } = useQuery({
    queryKey: ['quest-likes', id, user?.id],
    queryFn: async () => {
      // Get total like count
      const { count, error: countError } = await supabase
        .from('quest_likes')
        .select('*', { count: 'exact', head: true })
        .eq('quest_id', id);

      if (countError) throw countError;

      // Check if user has liked
      let isLiked = false;
      if (user?.id) {
        const { data: userLike } = await supabase
          .from('quest_likes')
          .select('id')
          .eq('quest_id', id)
          .eq('user_id', user.id)
          .maybeSingle();
        isLiked = !!userLike;
      }

      return { count: count || 0, isLiked };
    },
    enabled: !!id,
  });

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const gesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationX > 0) { // Only allow right swipe
        translateX.value = event.translationX;
      }
    })
    .onEnd(() => {
      if (translateX.value > width * 0.3) { // Threshold to trigger back
        runOnJS(goBack)();
      }
      translateX.value = withTiming(0);
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  // Check if quest is in bucket list
  const { data: isInBucketList } = useQuery({
    queryKey: ['bucket-list', user?.id, id],
    queryFn: async () => {
      const { data } = await supabase
        .from('bucket_list')
        .select()
        .eq('user_id', user?.id)
        .eq('quest_id', id)
        .maybeSingle();
      
      return !!data;
    },
    enabled: !!user?.id && !!id,
  });

  // Check if following quest author
  const { data: isFollowing } = useQuery({
    queryKey: ['following', user?.id, quest?.author?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('user_follows')
        .select()
        .eq('follower_id', user?.id)
        .eq('following_id', quest?.author?.id)
        .maybeSingle();
      
      return !!data;
    },
    enabled: !!user?.id && !!quest?.author?.id && user?.id !== quest?.author?.id,
  });

  // Check if user already has a clone of this quest
  const { data: hasClone } = useQuery({
    queryKey: ['user-quest-clone', user?.id, id],
    queryFn: async () => {
      const { data } = await supabase
        .from('quests')
        .select('id')
        .eq('source_quest_id', id)
        .eq('launched_by', user?.id)
        .eq('is_clone', true)
        .maybeSingle();
      
      return !!data;
    },
    enabled: !!user?.id && !!id,
  });

  const toggleFollow = async () => {
    if (!user || !quest?.author?.id) return;
    
    setLoading(true);
    try {
      if (isFollowing) {
        await supabase
          .from('user_follows')
          .delete()
          .eq('follower_id', user.id)
          .eq('following_id', quest.author.id);
      } else {
        await supabase
          .from('user_follows')
          .insert({
            follower_id: user.id,
            following_id: quest.author.id,
          });
      }

      // Invalidate relevant queries
      await queryClient.invalidateQueries({ queryKey: ['following'] });
      await queryClient.invalidateQueries({ queryKey: ['feed-quests'] });
    } catch (error) {
      console.error('Error toggling follow:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleBucketList = async () => {
    if (!user || !id) return;
    
    setLoading(true);
    try {
      if (isInBucketList) {
        await supabase
          .from('bucket_list')
          .delete()
          .eq('user_id', user.id)
          .eq('quest_id', id);
      } else {
        await supabase
          .from('bucket_list')
          .insert({
            user_id: user.id,
            quest_id: id,
          });
      }

      // Invalidate relevant queries
      await queryClient.invalidateQueries({ queryKey: ['bucket-list'] });
      await queryClient.invalidateQueries({ queryKey: ['saved-quests'] });
    } catch (error) {
      console.error('Error toggling bucket list:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleLike = async () => {
    if (!user) {
      if (Platform.OS === 'web') {
        alert('Please sign in to like this quest');
      } else {
        Alert.alert('Sign In Required', 'Please sign in to like this quest');
      }
      return;
    }
    if (!id) return;
    
    try {
      if (likeData?.isLiked) {
        await supabase
          .from('quest_likes')
          .delete()
          .eq('quest_id', id)
          .eq('user_id', user.id);
      } else {
        await supabase
          .from('quest_likes')
          .insert({
            quest_id: id,
            user_id: user.id,
          });
      }

      // Invalidate relevant queries
      await queryClient.invalidateQueries({ queryKey: ['quest-likes', id] });
      await queryClient.invalidateQueries({ queryKey: ['home-feed'] });
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        title: quest?.title,
        message: `Check out this amazing quest: ${quest?.title}\n\n${quest?.description}`,
        url: `https://yourapp.com/quest/${quest?.id}`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };
  
  const handleSubscribe = async () => {
    Alert.alert(
      'Subscribe to Quest',
      'Get exclusive updates, tips, and connect with fellow questers for $9.99/month',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Subscribe',
          style: 'default',
          onPress: () => {
            // Web payment flow would go here
            console.log('Subscription flow initiated');
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleLaunchQuest = () => {
    if (!user) {
      if (Platform.OS === 'web') {
        alert('Please sign in to launch this quest');
      } else {
        Alert.alert('Sign In Required', 'Please sign in to launch this quest');
      }
      return;
    }
    setShowLaunchModal(true);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <Trophy size={16} color={theme.colors.accent.success} />;
      case 'abandoned':
        return <XCircle size={16} color={theme.colors.accent.error} />;
      case 'awol':
        return <Clock size={16} color={theme.colors.accent.warning} />;
      case 'on_quest':
      default:
        return <RotateCcw size={16} color={theme.colors.silver.primary} />;
    }
  };

  const getStatusText = (status: string) => {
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return theme.colors.accent.success;
      case 'abandoned':
        return theme.colors.accent.error;
      case 'awol':
        return theme.colors.accent.warning;
      case 'on_quest':
      default:
        return theme.colors.silver.primary;
    }
  };
  
  if (isLoading) {
    return (
      <SafeAreaWrapper>
        <Header showBackButton />
        <ScrollView style={styles.scrollView}>
          {/* Image skeleton */}
          <Skeleton width={width} height={400} borderRadius={0} />
          
          <View style={styles.content}>
            {/* Header skeleton */}
            <View style={{ marginBottom: 20 }}>
              <Skeleton width="80%" height={32} style={{ marginBottom: 12 }} />
              <Skeleton width="60%" height={20} />
            </View>
            
            {/* Description skeleton */}
            <View style={{ marginBottom: 20 }}>
              <Skeleton width="100%" height={16} style={{ marginBottom: 8 }} />
              <Skeleton width="95%" height={16} style={{ marginBottom: 8 }} />
              <Skeleton width="85%" height={16} />
            </View>
            
            {/* Stats skeleton */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 }}>
              <Skeleton width={80} height={60} borderRadius={8} />
              <Skeleton width={80} height={60} borderRadius={8} />
              <Skeleton width={80} height={60} borderRadius={8} />
            </View>
          </View>
        </ScrollView>
      </SafeAreaWrapper>
    );
  }

  if (error || !quest) {
    return (
      <SafeAreaWrapper>
        <Header showBackButton />
        <View style={styles.notFound}>
          <Text 
            style={[
              styles.notFoundText, 
              { 
                fontFamily: theme.fontFamily.medium,
                color: theme.colors.text.primary 
              }
            ]}
          >
            {error ? 'Error loading quest' : 'Quest not found'}
          </Text>
        </View>
      </SafeAreaWrapper>
    );
  }
  
  const getQuestDuration = () => {
    return formatDistanceToNow(new Date(quest.created_at), { addSuffix: true });
  };
  
  const formatBudget = (budget: string) => {
    switch (budget) {
      case 'Broke':
        return '$';
      case 'Cheap':
        return '$$';
      case 'Mid':
        return '$$$';
      case 'Baller':
        return '$$$$';
      default:
        return '$$';
    }
  };
  
  // Get author data with fallbacks
  const authorData = {
    id: quest.author?.id || null,
    username: quest.author?.username || 'unknown',
    full_name: quest.author?.full_name || 'Unknown User',
    avatar_url: quest.author?.avatar_url || 'https://www.gravatar.com/avatar?d=mp'
  };

  // Check if this is a cloned quest
  const isClonedQuest = quest.is_clone && quest.source_quest_id;
  
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GestureDetector gesture={gesture}>
        <Animated.View 
          style={[
            { flex: 1, backgroundColor: theme.colors.background.primary },
            animatedStyle
          ]}
        >
          <ScrollView 
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            <Image 
              source={{ uri: quest.image_url }} 
              style={styles.heroImage}
              resizeMode="cover"
            />
            
            <View style={styles.headerOverlay}>
              <Header showBackButton />
            </View>
            
            <View 
              style={[
                styles.content, 
                { backgroundColor: theme.colors.background.primary }
              ]}
            >
              <View style={styles.authorContainer}>
                <Image source={{ uri: authorData.avatar_url }} style={styles.avatar} />
                <View style={styles.authorInfo}>
                  <Text 
                    style={[
                      styles.authorName, 
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.text.primary 
                      }
                    ]}
                  >
                    {authorData.full_name}
                  </Text>
                  <Text 
                    style={[
                      styles.timeAgo, 
                      { 
                        fontFamily: theme.fontFamily.regular,
                        color: theme.colors.text.tertiary 
                      }
                    ]}
                  >
                    {getQuestDuration()}
                  </Text>
                </View>
                
                <View style={styles.headerActions}>
                  {/* Quest Status - only show for quest owner */}
                  {user?.id === quest.author_id && (
                    <TouchableOpacity
                      style={[
                        styles.statusButton,
                        { backgroundColor: theme.colors.background.secondary }
                      ]}
                      onPress={() => setShowStatusModal(true)}
                    >
                      {getStatusIcon(quest.status)}
                      <Text 
                        style={[
                          styles.statusText,
                          { 
                            fontFamily: theme.fontFamily.medium,
                            color: getStatusColor(quest.status)
                          }
                        ]}
                      >
                        {getStatusText(quest.status)}
                      </Text>
                      <MoreVertical size={14} color={theme.colors.text.tertiary} />
                    </TouchableOpacity>
                  )}
                  
                  <TouchableOpacity 
                    style={styles.shareButton}
                    onPress={handleShare}
                  >
                    <Share2 size={20} color={theme.colors.text.tertiary} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Show clone attribution if this is a cloned quest */}
              {isClonedQuest && (
                <View 
                  style={[
                    styles.cloneAttribution,
                    { backgroundColor: theme.colors.background.secondary }
                  ]}
                >
                  <Text 
                    style={[
                      styles.cloneText,
                      { 
                        fontFamily: theme.fontFamily.regular,
                        color: theme.colors.text.secondary 
                      }
                    ]}
                  >
                    Originally created by{' '}
                    <Text 
                      style={[
                        styles.originalAuthor,
                        { 
                          fontFamily: theme.fontFamily.medium,
                          color: theme.colors.silver.primary 
                        }
                      ]}
                    >
                      @{authorData.username}
                    </Text>
                  </Text>
                </View>
              )}
              
              <Text 
                style={[
                  styles.title, 
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                {quest.title}
              </Text>
              
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <MapPin size={16} color={theme.colors.text.tertiary} />
                  <Text style={[styles.statText, { fontFamily: theme.fontFamily.regular, color: theme.colors.text.secondary }]}>
                    {quest.location}
                  </Text>
                </View>
                
                <View style={styles.statItem}>
                  <Clock size={16} color={theme.colors.text.tertiary} />
                  <Text style={[styles.statText, { fontFamily: theme.fontFamily.regular, color: theme.colors.text.secondary }]}>
                    {quest.timeframe}
                  </Text>
                </View>
                
                <View style={styles.statItem}>
                  <DollarSign size={16} color={theme.colors.text.tertiary} />
                  <Text style={[styles.statText, { fontFamily: theme.fontFamily.regular, color: theme.colors.text.secondary }]}>
                    {formatBudget(quest.budget)}
                  </Text>
                </View>
              </View>
              
              <View style={styles.tagsContainer}>
                {quest.type && (
                  <View 
                    style={[
                      styles.tagChip,
                      { backgroundColor: theme.colors.background.tertiary }
                    ]}
                  >
                    <Text 
                      style={[
                        styles.tagText,
                        { 
                          fontFamily: theme.fontFamily.medium,
                          color: theme.colors.text.secondary 
                        }
                      ]}
                    >
                      {quest.type}
                    </Text>
                  </View>
                )}
                {quest.distance && (
                  <View 
                    style={[
                      styles.tagChip,
                      { backgroundColor: theme.colors.background.tertiary }
                    ]}
                  >
                    <Text 
                      style={[
                        styles.tagText,
                        { 
                          fontFamily: theme.fontFamily.medium,
                          color: theme.colors.text.secondary 
                        }
                      ]}
                    >
                      {quest.distance}
                    </Text>
                  </View>
                )}
              </View>

              {/* Show clone statistics for original quests */}
              {!isClonedQuest && (
                <QuestCloneStats questId={quest.id} />
              )}
              
              <View 
                style={[
                  styles.separator,
                  { backgroundColor: theme.colors.background.tertiary }
                ]}
              />
              
              <Text 
                style={[
                  styles.sectionTitle, 
                  { 
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                Description
              </Text>
              
              <Text 
                style={[
                  styles.description, 
                  { 
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.secondary 
                  }
                ]}
              >
                {quest.description}
              </Text>
              
              <View 
                style={[
                  styles.separator,
                  { backgroundColor: theme.colors.background.tertiary }
                ]}
              />
              
              <Text 
                style={[
                  styles.sectionTitle, 
                  { 
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                Details
              </Text>
              
              <View style={styles.detailsContainer}>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.detailsScroll}
                >
                  <View 
                    style={[
                      styles.detailCard,
                      { backgroundColor: theme.colors.background.secondary }
                    ]}
                  >
                    <Tag size={20} color={theme.colors.silver.primary} />
                    <Text 
                      style={[
                        styles.detailLabel,
                        { 
                          fontFamily: theme.fontFamily.regular,
                          color: theme.colors.text.tertiary 
                        }
                      ]}
                    >
                      Type
                    </Text>
                    <Text 
                      style={[
                        styles.detailValue,
                        { 
                          fontFamily: theme.fontFamily.medium,
                          color: theme.colors.text.primary 
                        }
                      ]}
                    >
                      {quest.type}
                    </Text>
                  </View>
                  
                  <View 
                    style={[
                      styles.detailCard,
                      { backgroundColor: theme.colors.background.secondary }
                    ]}
                  >
                    <MapPin size={20} color={theme.colors.silver.primary} />
                    <Text 
                      style={[
                        styles.detailLabel,
                        { 
                          fontFamily: theme.fontFamily.regular,
                          color: theme.colors.text.tertiary 
                        }
                      ]}
                    >
                      Distance
                    </Text>
                    <Text 
                      style={[
                        styles.detailValue,
                        { 
                          fontFamily: theme.fontFamily.medium,
                          color: theme.colors.text.primary 
                        }
                      ]}
                    >
                      {quest.distance}
                    </Text>
                  </View>
                  
                  <View 
                    style={[
                      styles.detailCard,
                      { backgroundColor: theme.colors.background.secondary }
                    ]}
                  >
                    <Calendar size={20} color={theme.colors.silver.primary} />
                    <Text 
                      style={[
                        styles.detailLabel,
                        { 
                          fontFamily: theme.fontFamily.regular,
                          color: theme.colors.text.tertiary 
                        }
                      ]}
                    >
                      Best Time
                    </Text>
                    <Text 
                      style={[
                        styles.detailValue,
                        { 
                          fontFamily: theme.fontFamily.medium,
                          color: theme.colors.text.primary 
                        }
                      ]}
                    >
                      Anytime
                    </Text>
                  </View>
                </ScrollView>
              </View>
              
              <View 
                style={[
                  styles.separator,
                  { backgroundColor: theme.colors.background.tertiary }
                ]}
              />
              
              <DigitalProducts questId={quest.id} authorId={authorData.id} />
              
              <View style={styles.socialContainer}>
                <TouchableOpacity 
                  style={[
                    styles.likeButton,
                    { backgroundColor: theme.colors.background.secondary },
                    Platform.select({
                      web: {
                        cursor: 'pointer',
                      },
                    }),
                  ]}
                  onPress={toggleLike}
                >
                  <Heart 
                    size={20} 
                    color={likeData?.isLiked ? theme.colors.accent.error : theme.colors.text.tertiary}
                    fill={likeData?.isLiked ? theme.colors.accent.error : 'transparent'}
                    strokeWidth={1.5}
                  />
                  <Text 
                    style={[
                      styles.likeText,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: likeData?.isLiked ? theme.colors.accent.error : theme.colors.text.secondary 
                      }
                    ]}
                  >
                    {likeData?.count || 0}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[
                    styles.feedButton,
                    { backgroundColor: theme.colors.background.secondary },
                    Platform.select({
                      web: {
                        cursor: 'pointer',
                      },
                    }),
                  ]}
                  onPress={() => router.push(`/quest/${quest.id}/feed`)}
                >
                  <MessageSquare 
                    size={20} 
                    color={theme.colors.text.tertiary}
                    strokeWidth={1.5}
                  />
                  <Text 
                    style={[
                      styles.feedText,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.text.secondary 
                      }
                    ]}
                  >
                    View Quest Feed
                  </Text>
                  <View style={styles.commentCount}>
                    <Text 
                      style={[
                        styles.countText,
                        { 
                          fontFamily: theme.fontFamily.medium,
                          color: theme.colors.text.secondary 
                        }
                      ]}
                    >
                      {loreLogsCount}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
              
              <View style={styles.actionContainer}>
                {user?.id === quest.author_id && (
                  <Button
                    title="Edit Quest"
                    onPress={() => router.push(`/quest/${quest.id}/edit`)}
                    variant="outline"
                    style={styles.editButton}
                  />
                )}
                
                {user?.id !== quest.author_id && authorData.id && (
                  <View style={styles.actionRow}>
                    <Button
                      title={isFollowing ? "Following" : "Follow"}
                      onPress={toggleFollow}
                      variant={isFollowing ? "outline" : "primary"}
                      style={styles.followButton}
                      loading={loading}
                    />
                    <Button
                      title={isInBucketList ? "In Bucket List" : "Add to Bucket List"}
                      onPress={toggleBucketList}
                      variant={isInBucketList ? "outline" : "primary"}
                      style={styles.bucketButton}
                      loading={loading}
                    />
                  </View>
                )}

                {/* Launch Quest Button - Show for all users except quest owner */}
                {user?.id !== quest.author_id && (
                  <Button
                    title={hasClone ? "You've Launched This Quest" : "Launch This Quest"}
                    onPress={handleLaunchQuest}
                    disabled={hasClone}
                    style={[
                      styles.launchButton,
                      hasClone && styles.disabledButton
                    ]}
                  />
                )}
                
                {user?.id !== quest.author_id && (
                  <SubscriptionCard onSubscribe={handleSubscribe} />
                )}
              </View>
              
              <View style={styles.spacer} />
            </View>
          </ScrollView>

          <LaunchQuestModal
            visible={showLaunchModal}
            onClose={() => setShowLaunchModal(false)}
            originalQuest={quest}
          />

          <QuestStatusModal
            visible={showStatusModal}
            onClose={() => setShowStatusModal(false)}
            quest={quest}
            onUpdate={refetch}
          />
        </Animated.View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentContainer: {
    paddingBottom: 40,
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1,
  },
  heroImage: {
    width,
    height: 300,
  },
  content: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
    padding: 24,
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  authorInfo: {
    flex: 1,
    marginRight: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 12,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  statusText: {
    fontSize: 12,
  },
  shareButton: {
    padding: 8,
  },
  authorName: {
    fontSize: 16,
  },
  timeAgo: {
    fontSize: 12,
  },
  cloneAttribution: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  cloneText: {
    fontSize: 14,
    textAlign: 'center',
  },
  originalAuthor: {
    fontSize: 14,
  },
  title: {
    fontSize: 28,
    marginBottom: 16,
    lineHeight: 34,
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  statText: {
    fontSize: 14,
    marginLeft: 4,
  },
  separator: {
    height: 1,
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  detailsContainer: {
    marginTop: 8,
  },
  detailsScroll: {
    paddingRight: 16,
  },
  detailCard: {
    padding: 16,
    borderRadius: 6,
    marginRight: 12,
    width: 120,
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    marginTop: 8,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    textAlign: 'center',
  },
  guidesScroll: {
    paddingRight: 16,
    marginTop: 8,
    marginBottom: 24,
  },
  guideCard: {
    padding: 16,
    borderRadius: 6,
    marginRight: 12,
    width: 200,
  },
  guideIconContainer: {
    backgroundColor: 'rgba(147, 51, 234, 0.1)',
    width: 48,
    height: 48,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  tagChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 12,
  },
  socialContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  likeText: {
    fontSize: 14,
  },
  feedButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 6,
  },
  feedText: {
    fontSize: 14,
    marginLeft: 8,
    marginRight: 8,
  },
  commentCount: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  countText: {
    fontSize: 12,
  },
  actionContainer: {
    marginTop: 8,
    gap: 16,
  },
  editButton: {
    width: '100%',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  followButton: {
    flex: 1,
  },
  bucketButton: {
    flex: 1.5,
  },
  launchButton: {
    width: '100%',
  },
  disabledButton: {
    opacity: 0.6,
  },
  subscriptionCard: {
    padding: 16,
    borderRadius: 8,
  },
  subscriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  subscriptionTitle: {
    fontSize: 18,
  },
  subscriptionDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  subscriptionPrice: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  price: {
    fontSize: 24,
  },
  period: {
    fontSize: 14,
    marginLeft: 4,
  },
  subscribeButton: {
    width: '100%',
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundText: {
    fontSize: 16,
  },
  spacer: {
    height: 40,
  }
});