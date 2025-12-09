import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import { Settings, Camera, Map, Scroll, Medal, Users, Bookmark, Siren as Fire, Crown, ChevronRight, DollarSign, MessageCircle } from 'lucide-react-native';
import { decode } from 'base64-arraybuffer';
import SettingsModal from '@/components/SettingsModal';
import AllBadgesModal from '@/components/AllBadgesModal';
import BadgeDetailModal from '@/components/BadgeDetailModal';
import SubscriptionModal from '@/components/SubscriptionModal';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface StatItemProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  theme: any;
}

function StatItem({ icon, label, value, theme }: StatItemProps) {
  return (
    <View style={[styles.statItem, { backgroundColor: theme.colors.background.tertiary }]}>
      {icon}
      <Text style={[styles.statValue, { fontFamily: theme.fontFamily.titleBold, color: theme.colors.text.primary }]}>
        {value}
      </Text>
      <Text style={[styles.statLabel, { fontFamily: theme.fontFamily.regular, color: theme.colors.text.tertiary }]}>
        {label}
      </Text>
    </View>
  );
}

export default function Profile() {
  const theme = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showSubscription, setShowSubscription] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [showAllBadges, setShowAllBadges] = useState(false);
  const [showBadgeDetail, setShowBadgeDetail] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<any>(null);

  const { data: userQuests = [] } = useQuery({
    queryKey: ['user-quests', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('quests')
        .select(`*, profiles!author_id (id, full_name, avatar_url)`)
        .eq('author_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(3);
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: stats } = useQuery({
    queryKey: ['userStats', user?.id],
    queryFn: async () => {
      const { data: existingStats } = await supabase.from('user_stats').select('*').eq('user_id', user?.id).maybeSingle();
      const { count: questCount } = await supabase.from('quests').select('*', { count: 'exact', head: true }).eq('author_id', user?.id);
      const { count: logsCount } = await supabase.from('lore_logs').select('*', { count: 'exact', head: true }).eq('author_id', user?.id);
      const { count: badgeCount } = await supabase.from('user_badges').select('*', { count: 'exact', head: true }).eq('user_id', user?.id);
      
      // Get real follower and following counts
      const { count: followerCount } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', user?.id);
      
      const { count: followingCount } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('follower_id', user?.id);
      
      return {
        ...existingStats,
        quests_completed: questCount || 0,
        lore_logs_written: logsCount || 0,
        badges_earned: badgeCount || 0,
        follower_count: followerCount || 0,
        following_count: followingCount || 0,
        total_quest_views: existingStats?.total_quest_views || 0,
      };
    },
    enabled: !!user?.id,
  });

  const { data: badges } = useQuery({
    queryKey: ['userBadges', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_badges')
        .select(`badge_id, earned_at, badges (id, name, description, icon_emoji, rarity)`)
        .eq('user_id', user?.id)
        .order('earned_at', { ascending: false })
        .limit(6);
      if (error) throw error;
      return data.map(b => ({ ...b.badges, earned_at: b.earned_at }));
    },
    enabled: !!user?.id,
  });

  const { data: allBadges = [] } = useQuery({
    queryKey: ['allBadges'],
    queryFn: async () => {
      const { data, error } = await supabase.from('badges').select('*').order('rarity', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const earnedBadgeIds = new Set(badges ? badges.map((badge: any) => badge.id) : []);

  const getRarityColor = useCallback((rarity: string) => {
    const colors: Record<string, string> = {
      common: theme.colors.text.tertiary,
      uncommon: '#4ade80',
      rare: '#60a5fa',
      epic: '#a78bfa',
      legendary: '#f59e0b',
      mythic: '#f43f5e',
    };
    return colors[rarity.toLowerCase()] || theme.colors.text.tertiary;
  }, [theme]);

  useEffect(() => {
    if (user?.avatar_url) setAvatar(user.avatar_url);
  }, [user]);

  if (!user) return null;

  const pickImage = async () => {
    setError(null);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });
      if (!result.canceled && result.assets[0]) {
        setUploading(true);
        setError(null);
        const file = result.assets[0];
        
        // Determine file extension from MIME type or URI
        // Blob URIs (web) don't have extensions, so we check mimeType first
        let fileExt = 'jpg';
        if (file.mimeType) {
          // Extract extension from mimeType (e.g., 'image/jpeg' -> 'jpeg')
          const mimeExt = file.mimeType.split('/')[1];
          if (mimeExt === 'jpeg') fileExt = 'jpg';
          else if (mimeExt && !mimeExt.includes(':')) fileExt = mimeExt;
        } else if (file.uri && !file.uri.startsWith('blob:')) {
          // Fallback to URI extension for native platforms
          const uriExt = file.uri.split('.').pop()?.toLowerCase();
          if (uriExt && uriExt.length <= 4) fileExt = uriExt;
        }
        
        // Use user ID as folder for proper RLS policy matching
        const filePath = `${user?.id}/${user?.id}-${Date.now()}.${fileExt}`;
        
        // Ensure base64 data exists
        if (!file.base64) {
          throw new Error('No image data available. Please try again.');
        }
        
        console.log('Uploading avatar:', { filePath, fileExt, base64Length: file.base64.length });
        
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, decode(file.base64), { 
            contentType: `image/${fileExt}`, 
            upsert: true 
          });
        
        if (uploadError) {
          console.error('Upload error details:', uploadError);
          throw new Error(`Upload failed: ${uploadError.message}`);
        }
        
        const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(filePath);
        
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ avatar_url: publicUrl })
          .eq('id', user?.id);
        
        if (updateError) {
          throw new Error(`Profile update failed: ${updateError.message}`);
        }
        
        setAvatar(publicUrl);
        queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to upload avatar');
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaWrapper>
      <Header
        title="Profile"
        rightComponent={
          <TouchableOpacity style={styles.settingsButton} onPress={() => setShowSettings(true)}>
            <Settings size={22} color={theme.colors.text.primary} />
          </TouchableOpacity>
        }
      />

      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Header Card */}
        <View style={[styles.profileCard, { backgroundColor: theme.colors.background.secondary }]}>
          <View style={styles.avatarSection}>
            <View style={styles.avatarWrapper}>
              <Image source={{ uri: avatar || 'https://www.gravatar.com/avatar?d=mp' }} style={styles.avatar} />
              <TouchableOpacity
                style={[styles.cameraButton, { backgroundColor: theme.colors.silver.primary }]}
                onPress={pickImage}
                disabled={uploading}
              >
                <Camera size={14} color="#000" />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={[styles.userName, { fontFamily: theme.fontFamily.titleBold, color: theme.colors.text.primary }]}>
            {user.name}
          </Text>
          <Text style={[styles.userEmail, { fontFamily: theme.fontFamily.regular, color: theme.colors.text.tertiary }]}>
            {user.email}
          </Text>

          <View style={[styles.roleTag, { backgroundColor: theme.colors.silver.primary + '20' }]}>
            <Text style={[styles.roleText, { fontFamily: theme.fontFamily.medium, color: theme.colors.silver.primary }]}>
              {user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Explorer'}
            </Text>
          </View>

          {user.interests?.length > 0 && (
            <View style={styles.interestsRow}>
              {user.interests.slice(0, 4).map((interest: string, i: number) => (
                <View key={i} style={[styles.interestTag, { backgroundColor: theme.colors.background.tertiary }]}>
                  <Text style={[styles.interestText, { fontFamily: theme.fontFamily.regular, color: theme.colors.text.secondary }]}>
                    {interest}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {error && <Text style={[styles.errorText, { color: theme.colors.accent.error }]}>{error}</Text>}
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatItem icon={<Map size={18} color={theme.colors.silver.primary} />} label="Quests" value={stats?.quests_completed || 0} theme={theme} />
          <StatItem icon={<Scroll size={18} color={theme.colors.silver.primary} />} label="Logs" value={stats?.lore_logs_written || 0} theme={theme} />
          <StatItem icon={<Medal size={18} color={theme.colors.silver.primary} />} label="Badges" value={stats?.badges_earned || 0} theme={theme} />
          <StatItem icon={<Users size={18} color={theme.colors.silver.primary} />} label="Followers" value={stats?.follower_count || 0} theme={theme} />
        </View>

        {/* Badges Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { fontFamily: theme.fontFamily.titleBold, color: theme.colors.text.primary }]}>
              Badges
            </Text>
            <TouchableOpacity style={styles.seeAllBtn} onPress={() => setShowAllBadges(true)}>
              <Text style={[styles.seeAllText, { fontFamily: theme.fontFamily.medium, color: theme.colors.silver.primary }]}>
                See All
              </Text>
              <ChevronRight size={16} color={theme.colors.silver.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.badgesScroll}>
            {(badges || []).map((badge: any) => (
              <TouchableOpacity
                key={badge.id}
                style={[styles.badgeCard, { backgroundColor: theme.colors.background.secondary }]}
                onPress={() => { setSelectedBadge(badge); setShowBadgeDetail(true); }}
              >
                <View style={[styles.badgeIcon, { backgroundColor: theme.colors.background.tertiary }]}>
                  <Text style={styles.badgeEmoji}>{badge.icon_emoji || '🏆'}</Text>
                </View>
                <Text style={[styles.badgeName, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }]} numberOfLines={1}>
                  {badge.name}
                </Text>
                <Text style={[styles.badgeRarity, { fontFamily: theme.fontFamily.regular, color: getRarityColor(badge.rarity) }]}>
                  {badge.rarity}
                </Text>
              </TouchableOpacity>
            ))}
            {(!badges || badges.length === 0) && (
              <Text style={[styles.emptyText, { color: theme.colors.text.tertiary }]}>No badges yet</Text>
            )}
          </ScrollView>
        </View>

        {/* Creator Card */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { fontFamily: theme.fontFamily.titleBold, color: theme.colors.text.primary, marginBottom: 12 }]}>
            Creator Tools
          </Text>
          <TouchableOpacity
            style={[styles.creatorCard, { backgroundColor: theme.colors.background.secondary }]}
            onPress={() => router.push('/settings/creator' as any)}
            activeOpacity={0.8}
          >
            <View style={styles.creatorContent}>
              <View style={[styles.creatorIconBg, { backgroundColor: theme.colors.silver.primary + '20' }]}>
                <Crown size={24} color={theme.colors.silver.primary} />
              </View>
              <View style={styles.creatorInfo}>
                <Text style={[styles.creatorTitle, { fontFamily: theme.fontFamily.titleBold, color: theme.colors.text.primary }]}>
                  Monetize Your Content
                </Text>
                <Text style={[styles.creatorDesc, { fontFamily: theme.fontFamily.regular, color: theme.colors.text.tertiary }]}>
                  Enable tips, messages & subscriptions
                </Text>
              </View>
              <ChevronRight size={20} color={theme.colors.text.tertiary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Quests Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { fontFamily: theme.fontFamily.titleBold, color: theme.colors.text.primary }]}>
              Your Quests
            </Text>
            <TouchableOpacity style={styles.seeAllBtn} onPress={() => router.push('/(tabs)/quests')}>
              <Text style={[styles.seeAllText, { fontFamily: theme.fontFamily.medium, color: theme.colors.silver.primary }]}>
                See All
              </Text>
              <ChevronRight size={16} color={theme.colors.silver.primary} />
            </TouchableOpacity>
          </View>

          {userQuests.map((quest: any) => (
            <TouchableOpacity
              key={quest.id}
              style={[styles.questCard, { backgroundColor: theme.colors.background.secondary }]}
              onPress={() => router.push(`/quest/${quest.id}`)}
            >
              <Image
                source={{ uri: quest.image_url || 'https://images.pexels.com/photos/2387873/pexels-photo-2387873.jpeg' }}
                style={styles.questImage}
              />
              <View style={styles.questInfo}>
                <Text style={[styles.questTitle, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }]} numberOfLines={2}>
                  {quest.title}
                </Text>
                <View style={styles.questMeta}>
                  <Fire size={12} color={theme.colors.text.tertiary} />
                  <Text style={[styles.questMetaText, { fontFamily: theme.fontFamily.regular, color: theme.colors.text.tertiary }]}>
                    {quest.view_count || 0} views
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}

          {userQuests.length === 0 && (
            <View style={[styles.emptyCard, { backgroundColor: theme.colors.background.secondary }]}>
              <Text style={[styles.emptyText, { color: theme.colors.text.tertiary }]}>No quests created yet</Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: theme.colors.background.secondary }]}
            onPress={() => setShowSubscription(true)}
          >
            <Crown size={20} color={theme.colors.silver.primary} />
            <Text style={[styles.actionBtnText, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary }]}>
              Upgrade to Arc+
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.primaryBtn, { backgroundColor: theme.colors.silver.primary }]}
            onPress={() => router.push('/lore-trail' as any)}
          >
            <Map size={20} color="#000" />
            <Text style={[styles.actionBtnText, { fontFamily: theme.fontFamily.medium, color: '#000' }]}>
              View Lore Trail
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>

      <SettingsModal visible={showSettings} onClose={() => setShowSettings(false)} />
      <SubscriptionModal visible={showSubscription} onClose={() => setShowSubscription(false)} />
      <AllBadgesModal
        visible={showAllBadges}
        onClose={() => setShowAllBadges(false)}
        badges={allBadges || []}
        earnedBadgeIds={earnedBadgeIds}
        onSelectBadge={(badge: any) => { setSelectedBadge(badge); setShowBadgeDetail(true); }}
      />
      <BadgeDetailModal
        visible={showBadgeDetail}
        onClose={() => setShowBadgeDetail(false)}
        badge={selectedBadge}
        isEarned={selectedBadge ? earnedBadgeIds.has(selectedBadge.id) : false}
      />
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  settingsButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },

  // Profile Card
  profileCard: { borderRadius: 16, padding: 24, alignItems: 'center', marginBottom: 16 },
  avatarSection: { marginBottom: 16 },
  avatarWrapper: { position: 'relative' },
  avatar: { width: 88, height: 88, borderRadius: 44 },
  cameraButton: { position: 'absolute', bottom: 0, right: -4, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  userName: { fontSize: 22, marginBottom: 4 },
  userEmail: { fontSize: 14, marginBottom: 12 },
  roleTag: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginBottom: 16 },
  roleText: { fontSize: 13 },
  interestsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  interestTag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  interestText: { fontSize: 12 },
  errorText: { fontSize: 13, marginTop: 12 },

  // Stats
  statsGrid: { flexDirection: 'row', gap: 8, marginBottom: 24 },
  statItem: { flex: 1, alignItems: 'center', paddingVertical: 16, borderRadius: 12 },
  statValue: { fontSize: 18, marginTop: 8, marginBottom: 2 },
  statLabel: { fontSize: 11 },

  // Sections
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 18 },
  seeAllBtn: { flexDirection: 'row', alignItems: 'center' },
  seeAllText: { fontSize: 13, marginRight: 2 },

  // Badges
  badgesScroll: { paddingRight: 16 },
  badgeCard: { width: 100, padding: 12, borderRadius: 12, marginRight: 10, alignItems: 'center' },
  badgeIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  badgeEmoji: { fontSize: 22 },
  badgeName: { fontSize: 12, textAlign: 'center', marginBottom: 4 },
  badgeRarity: { fontSize: 10, textTransform: 'capitalize' },

  // Creator Card
  creatorCard: { borderRadius: 12, padding: 16 },
  creatorContent: { flexDirection: 'row', alignItems: 'center' },
  creatorIconBg: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  creatorInfo: { flex: 1 },
  creatorTitle: { fontSize: 15, marginBottom: 2 },
  creatorDesc: { fontSize: 12 },

  // Quests
  questCard: { flexDirection: 'row', borderRadius: 12, overflow: 'hidden', marginBottom: 10 },
  questImage: { width: 72, height: 72 },
  questInfo: { flex: 1, padding: 12, justifyContent: 'center' },
  questTitle: { fontSize: 14, marginBottom: 6, lineHeight: 18 },
  questMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  questMetaText: { fontSize: 11 },

  // Empty State
  emptyCard: { padding: 24, borderRadius: 12, alignItems: 'center' },
  emptyText: { fontSize: 13 },

  // Action Buttons
  actionButtons: { gap: 10 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, borderRadius: 12, gap: 10 },
  primaryBtn: {},
  actionBtnText: { fontSize: 15 },
});
