import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, ActivityIndicator, Alert, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import Button from '@/components/Button';
import { 
  Map, 
  Scroll, 
  Medal, 
  Users, 
  Bookmark, 
  Siren as Fire, 
  Crown, 
  ChevronRight,
  Heart,
  MessageSquare,
  DollarSign
} from 'lucide-react-native';
import QuestCard from '@/components/QuestCard';
import FollowButton from '@/components/FollowButton';
import TipModal from '@/components/TipModal';
import SubscribeModal from '@/components/SubscribeModal';
import { SkeletonUserProfile, SkeletonList, SkeletonQuestCard } from '@/components/Skeleton';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  name: {
    fontSize: 24,
    marginBottom: 4,
  },
  username: {
    fontSize: 16,
    marginBottom: 12,
  },
  bio: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  roleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  role: {
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  premiumText: {
    fontSize: 12,
    marginLeft: 4,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 24,
  },
  interestChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    margin: 4,
  },
  interestText: {
    fontSize: 14,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  followButton: {
    marginHorizontal: 4,
    marginBottom: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginHorizontal: 4,
    marginBottom: 8,
  },
  actionButtonText: {
    fontSize: 14,
    marginLeft: 6,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAllText: {
    fontSize: 14,
    marginRight: 4,
  },
  emptyText: {
    textAlign: 'center',
    padding: 16,
    fontSize: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
    paddingVertical: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 14,
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  badgeItem: {
    alignItems: 'center',
    margin: 8,
    width: 80,
  },
  badgeEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  badgeName: {
    fontSize: 12,
    textAlign: 'center',
  },
  rarityIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 4,
  },
  rarityText: {
    fontSize: 10,
  },
});

export default function UserProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showTipModal, setShowTipModal] = useState(false);
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch user profile
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['public-profile', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
  
  // Fetch user preferences
  const { data: creatorPreferences, isLoading: preferencesLoading } = useQuery({
    queryKey: ['creator-preferences', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_preferences')
        .select('creator_features_enabled, tipping_enabled, messaging_enabled, subscription_enabled, subscription_price')
        .eq('user_id', id)
        .maybeSingle();
      
      if (error) throw error;
      
      // If no preferences found, return default values
      if (!data) {
        return {
          creator_features_enabled: false,
          tipping_enabled: false,
          messaging_enabled: false,
          subscription_enabled: false,
          subscription_price: 4.99
        };
      }
      return data;
    },
    enabled: !!id,
  });

  // Fetch user's quests
  const { data: userQuests = [], isLoading: questsLoading } = useQuery({
    queryKey: ['user-public-quests', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('quests')
        .select(`
          *,
          profiles!author_id (
            id,
            full_name,
            avatar_url
          )
        `)
        .eq('author_id', id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Fetch user stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['user-public-stats', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_stats')
        .select('*')
        .eq('user_id', id);
      
      if (error) throw error;
      // Return the first entry or a default empty stats object
      return data && data.length > 0 ? data[0] : {
        user_id: id,
        quests_completed: 0,
        lore_logs_written: 0,
        total_xp: 0,
        level: 1,
        badges_earned: 0
      };
    },
    enabled: !!id,
  });
  
  interface Badge {
    id: string;
    name: string;
    description: string;
    icon_emoji: string;
    rarity: string;
    earned_at?: string;
  }

  interface BadgeResponse {
    badge_id: string;
    earned_at: string;
    badges: {
      id: string;
      name: string;
      description: string;
      icon_emoji: string;
      rarity: string;
    };
  }

  // Fetch user badges
  const { data: badges = [], isLoading: badgesLoading } = useQuery<Badge[]>({
    queryKey: ['user-public-badges', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_badges')
        .select(`
          badge_id,
          earned_at,
          badges (
            id,
            name,
            description,
            icon_emoji,
            rarity
          )
        `)
        .eq('user_id', id)
        .order('earned_at', { ascending: false })
        .limit(6);
      
      if (error) throw error;
      return (data as any[]).map(b => ({
        ...b.badges,
        earned_at: b.earned_at
      }));
    },
    enabled: !!id,
  });

  // Check if following this user
  const { data: isFollowing } = useQuery({
    queryKey: ['following', user?.id, id],
    queryFn: async () => {
      const { data } = await supabase
        .from('user_follows')
        .select()
        .eq('follower_id', user?.id)
        .eq('following_id', id)
        .maybeSingle();
      
      return !!data;
    },
    enabled: !!user?.id && !!id && user?.id !== id,
  });

  // Fetch follower and following counts
  const { data: followerCount = 0 } = useQuery({
    queryKey: ['follower-count', id],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('user_follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', id);
      
      if (error) throw error;
      return count || 0;
    },
    enabled: !!id,
  });

  const { data: followingCount = 0 } = useQuery({
    queryKey: ['following-count', id],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('user_follows')
        .select('*', { count: 'exact', head: true })
        .eq('follower_id', id);
      
      if (error) throw error;
      return count || 0;
    },
    enabled: !!id,
  });

  const handleFollow = async () => {
    if (!user) {
      if (Platform.OS === 'web') {
        alert('Please sign in to follow users');
      } else {
        Alert.alert('Sign In Required', 'Please sign in to follow users');
      }
      return;
    }
    
    setLoading(true);
    try {
      if (isFollowing) {
        await supabase
          .from('user_follows')
          .delete()
          .eq('follower_id', user.id)
          .eq('following_id', id);
      } else {
        await supabase
          .from('user_follows')
          .insert({
            follower_id: user.id,
            following_id: id,
          });
      }

      // Invalidate relevant queries
      await queryClient.invalidateQueries({ queryKey: ['following'] });
      await queryClient.invalidateQueries({ queryKey: ['follower-count'] });
      await queryClient.invalidateQueries({ queryKey: ['following-count'] });
      await queryClient.invalidateQueries({ queryKey: ['feed-quests'] });
    } catch (error) {
      console.error('Error toggling follow:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTip = () => {
    if (!user) {
      if (Platform.OS === 'web') {
        alert('Please sign in to tip creators');
      } else {
        Alert.alert('Sign In Required', 'Please sign in to tip creators');
      }
      return;
    }
    
    setShowTipModal(true);
  };

  const handleSubscribe = () => {
    if (!user) {
      if (Platform.OS === 'web') {
        alert('Please sign in to subscribe to creators');
      } else {
        Alert.alert('Sign In Required', 'Please sign in to subscribe to creators');
      }
      return;
    }
    
    setShowSubscribeModal(true);
  };

  const handleMessage = () => {
    if (!user) {
      if (Platform.OS === 'web') {
        alert('Please sign in to message creators');
      } else {
        Alert.alert('Sign In Required', 'Please sign in to message creators');
      }
      return;
    }
    // Navigate to messaging screen
    // For Expo Router navigation
    router.push(`/messages/${id as string}` as any);
  };

  // Check if this is the current user's profile
  const isOwnProfile = user?.id === id;

// ...
  // If profile is loading, show loading state
  if (profileLoading || !profile) {
    return (
      <SafeAreaWrapper>
        <Header showBackButton title="Profile" />
        <ScrollView style={styles.container}>
          <SkeletonUserProfile />
          <View style={{ padding: 16 }}>
            <SkeletonList count={2} ItemSkeleton={SkeletonQuestCard} />
          </View>
        </ScrollView>
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper>
      <Header 
        showBackButton 
        title={isOwnProfile ? "Your Profile" : "Profile"} 
      />
      
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Image 
              source={{ uri: profile.avatar_url || 'https://www.gravatar.com/avatar?d=mp' }}
              style={styles.avatar}
            />
          </View>
          
          <Text 
            style={[
              styles.name,
              { 
                fontFamily: theme.fontFamily.titleBold,
                color: theme.colors.text.primary 
              }
            ]}
          >
            {profile.full_name || profile.username}
          </Text>
          
          <Text 
            style={[
              styles.username,
              { 
                fontFamily: theme.fontFamily.regular,
                color: theme.colors.text.secondary 
              }
            ]}
          >
            @{profile.username}
          </Text>
          
          {profile.bio && (
            <Text 
              style={[
                styles.bio,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              {profile.bio}
            </Text>
          )}
          
          <View style={styles.roleContainer}>
            <Text 
              style={[
                styles.role,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.silver.primary,
                  backgroundColor: 'rgba(147, 51, 234, 0.1)'
                }
              ]}
            >
              {profile.role?.charAt(0).toUpperCase() + profile.role?.slice(1) || 'Explorer'}
            </Text>
            
            {profile.subscription_tier === 'premium' && (
              <View 
                style={[
                  styles.premiumBadge,
                  { backgroundColor: 'rgba(147, 51, 234, 0.1)' }
                ]}
              >
                <Crown size={14} color={theme.colors.silver.primary} />
                <Text 
                  style={[
                    styles.premiumText,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.silver.primary 
                    }
                  ]}
                >
                  Arc+
                </Text>
              </View>
            )}
          </View>
          
          {profile.interests && profile.interests.length > 0 && (
            <View style={styles.interestsContainer}>
              {profile.interests.map((interest: string, index: number) => (
                <View 
                  key={index}
                  style={[
                    styles.interestChip,
                    { backgroundColor: theme.colors.background.secondary }
                  ]}
                >
                  <Text 
                    style={[
                      styles.interestText,
                      { 
                        fontFamily: theme.fontFamily.regular,
                        color: theme.colors.text.secondary 
                      }
                    ]}
                  >
                    {interest}
                  </Text>
                </View>
              ))}
            </View>
          )}
          
          {!isOwnProfile && profile.username !== 'arcsystem' && (
            <View style={styles.actionButtons}>
              <FollowButton 
                userId={id as string} 
                style={styles.followButton} 
              />
              
              {profile.subscription_tier === 'premium' && (!creatorPreferences || creatorPreferences.tipping_enabled) && (
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    { backgroundColor: theme.colors.background.secondary }
                  ]}
                  onPress={handleTip}
                >
                  <DollarSign size={20} color={theme.colors.text.primary} />
                  <Text 
                    style={[
                      styles.actionButtonText,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.text.primary 
                      }
                    ]}
                  >
                    Tip
                  </Text>
                </TouchableOpacity>
              )}
              
              {profile.subscription_tier === 'premium' && (!creatorPreferences || creatorPreferences.messaging_enabled) && (
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    { backgroundColor: theme.colors.background.secondary }
                  ]}
                  onPress={handleMessage}
                >
                  <MessageSquare size={20} color={theme.colors.text.primary} />
                  <Text 
                    style={[
                      styles.actionButtonText,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.text.primary 
                      }
                    ]}
                  >
                    Message
                  </Text>
                </TouchableOpacity>
              )}
              
              {profile.subscription_tier === 'premium' && (!creatorPreferences || creatorPreferences.subscription_enabled) && (
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    { backgroundColor: theme.colors.background.secondary }
                  ]}
                  onPress={handleSubscribe}
                >
                  <Crown size={20} color={theme.colors.text.primary} />
                  <Text 
                    style={[
                      styles.actionButtonText,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.text.primary 
                      }
                    ]}
                  >
                    Subscribe to Creator
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
        
        {/* Badges Section */}
        {badges.length > 0 && (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Text 
                style={[
                  styles.sectionTitle,
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                Badges
              </Text>
            </View>
            
            <View style={styles.badgesContainer}>
              {badges.map((badge) => (
                <View key={badge.id} style={styles.badgeItem}>
                  <Text style={styles.badgeEmoji}>{badge.icon_emoji || '🏆'}</Text>
                  <Text 
                    style={[
                      styles.badgeName,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.text.primary 
                      }
                    ]}
                  >
                    {badge.name}
                  </Text>
                  <View 
                    style={[
                      styles.rarityIndicator,
                      { 
                        backgroundColor: badge.rarity === 'legendary' ? 'rgba(245, 158, 11, 0.2)' :
                                        badge.rarity === 'epic' ? 'rgba(167, 139, 250, 0.2)' :
                                        badge.rarity === 'rare' ? 'rgba(96, 165, 250, 0.2)' :
                                        badge.rarity === 'uncommon' ? 'rgba(74, 222, 128, 0.2)' :
                                        'rgba(156, 163, 175, 0.2)'
                      }
                    ]}
                  >
                    <Text 
                      style={[
                        styles.rarityText,
                        { 
                          fontFamily: theme.fontFamily.regular,
                          color: badge.rarity === 'legendary' ? '#f59e0b' :
                                badge.rarity === 'epic' ? '#a78bfa' :
                                badge.rarity === 'rare' ? '#60a5fa' :
                                badge.rarity === 'uncommon' ? '#4ade80' :
                                theme.colors.text.tertiary
                        }
                      ]}
                    >
                      {badge.rarity}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text 
              style={[
                styles.sectionTitle,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Quests
            </Text>
            <TouchableOpacity 
              style={styles.seeAllButton}
              onPress={() => router.push(`/user/${id as string}/quests` as any)}
            >
              <Text 
                style={[
                  styles.seeAllText,
                  { 
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.silver.primary 
                  }
                ]}
              >
                See All
              </Text>
              <ChevronRight size={16} color={theme.colors.silver.primary} />
            </TouchableOpacity>
          </View>
          
          {questsLoading ? (
            <SkeletonList count={3} ItemSkeleton={SkeletonQuestCard} />
          ) : userQuests.length > 0 ? (
            userQuests.map((quest) => (
              <QuestCard key={quest.id} quest={quest} />
            ))
          ) : (
            <Text 
              style={[
                styles.emptyText,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.tertiary 
                }
              ]}
            >
              No quests created yet
            </Text>
          )}
        </View>
      </ScrollView>

      {showTipModal && profile && (
        <TipModal
          visible={showTipModal}
          onClose={() => setShowTipModal(false)}
          userId={profile.id}
          username={profile.full_name || profile.username || ''}
        />
      )}
      
      {showSubscribeModal && profile && creatorPreferences && (
        <SubscribeModal
          visible={showSubscribeModal}
          onClose={() => setShowSubscribeModal(false)}
          creatorId={id as string}
          creatorName={profile?.full_name || profile?.username || ''}
          subscriptionPrice={creatorPreferences?.subscription_price || 4.99}
        />
      )}
    </SafeAreaWrapper>
  );
}