import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Platform,
  Linking,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import { MapPin, ExternalLink, Calendar, Type, Camera, Video, Link2 } from 'lucide-react-native';
import { Skeleton } from '@/components/Skeleton';

const { width, height } = Dimensions.get('window');

export default function LoreTrailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();

  // Fetch quest data
  const { data: quest } = useQuery({
    queryKey: ['quest', id],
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
        .eq('id', id)
        .single();

      if (error) throw error;
      return { ...data, author: data.profiles };
    },
    enabled: !!id,
  });

  // Fetch lore logs with location data
  const { data: loreLogs = [], isLoading } = useQuery({
    queryKey: ['quest-trail-logs', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lore_logs')
        .select(`
          *,
          profiles!author_id (
            id,
            full_name,
            avatar_url
          )
        `)
        .eq('quest_id', id)
        .not('latitude', 'is', null)
        .not('longitude', 'is', null)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data?.map(log => ({ ...log, author: log.profiles })) || [];
    },
    enabled: !!id,
  });

  const getLogTypeIcon = (logType: string) => {
    switch (logType) {
      case 'text':
        return <Type size={16} color={theme.colors.silver.primary} />;
      case 'location':
        return <MapPin size={16} color={theme.colors.silver.primary} />;
      case 'image':
        return <Camera size={16} color={theme.colors.silver.primary} />;
      case 'video':
        return <Video size={16} color={theme.colors.silver.primary} />;
      case 'url':
        return <Link2 size={16} color={theme.colors.silver.primary} />;
      default:
        return <Type size={16} color={theme.colors.silver.primary} />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const openInMaps = (latitude: number, longitude: number, location?: string) => {
    const label = location ? encodeURIComponent(location) : 'Location';
    const url = Platform.select({
      ios: `maps:0,0?q=${latitude},${longitude}(${label})`,
      android: `geo:0,0?q=${latitude},${longitude}(${label})`,
      web: `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
    });

    if (url) {
      Linking.openURL(url);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaWrapper>
        <Header showBackButton title="Lore Trail" />
        <ScrollView style={styles.container}>
          <View style={{ padding: 16 }}>
            {/* Map skeleton */}
            <Skeleton width="100%" height={300} borderRadius={12} style={{ marginBottom: 20 }} />
            
            {/* Trail points skeleton */}
            {[1, 2, 3].map((_, index) => (
              <View key={index} style={{ marginBottom: 16 }}>
                <Skeleton width="80%" height={20} style={{ marginBottom: 8 }} />
                <Skeleton width="100%" height={60} borderRadius={8} />
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaWrapper>
    );
  }

  if (loreLogs.length === 0) {
    return (
      <SafeAreaWrapper>
        <Header showBackButton title="Lore Trail" />
        <View style={styles.emptyContainer}>
          <MapPin size={64} color={theme.colors.text.tertiary} />
          <Text 
            style={[
              styles.emptyTitle,
              { 
                fontFamily: theme.fontFamily.titleBold,
                color: theme.colors.text.primary 
              }
            ]}
          >
            No Trail Yet
          </Text>
          <Text 
            style={[
              styles.emptyText,
              { 
                fontFamily: theme.fontFamily.regular,
                color: theme.colors.text.secondary 
              }
            ]}
          >
            {quest?.title ? `"${quest.title}"` : 'This quest'} doesn't have any location-based updates yet. Start adding check-ins to build your lore trail!
          </Text>
        </View>
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper>
      <Header showBackButton title="Lore Trail" />
      
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View 
          style={[
            styles.notice,
            { backgroundColor: theme.colors.background.secondary }
          ]}
        >
          <MapPin size={20} color={theme.colors.silver.primary} />
          <Text 
            style={[
              styles.noticeText,
              { 
                fontFamily: theme.fontFamily.medium,
                color: theme.colors.text.primary 
              }
            ]}
          >
            Tap locations to open in maps app
          </Text>
        </View>

        <Text 
          style={[
            styles.trailTitle,
            { 
              fontFamily: theme.fontFamily.titleBold,
              color: theme.colors.text.primary 
            }
          ]}
        >
          Trail Locations ({loreLogs.length})
        </Text>

        {loreLogs.map((log, index) => (
          <TouchableOpacity
            key={log.id}
            style={[
              styles.logCard,
              { backgroundColor: theme.colors.background.secondary }
            ]}
            onPress={() => openInMaps(log.latitude, log.longitude, log.location)}
          >
            <View style={styles.logHeader}>
              <View style={styles.logMeta}>
                <View style={styles.logTypeIndicator}>
                  {getLogTypeIcon(log.log_type)}
                </View>
                <Text 
                  style={[
                    styles.logDate,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  Stop {index + 1} • {formatDate(log.created_at)}
                </Text>
              </View>
              <ExternalLink size={16} color={theme.colors.text.tertiary} />
            </View>

            <Text 
              style={[
                styles.logContent,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.secondary 
                }
              ]}
              numberOfLines={2}
            >
              {log.content}
            </Text>

            {log.location && (
              <View style={styles.logLocation}>
                <MapPin size={14} color={theme.colors.text.tertiary} />
                <Text 
                  style={[
                    styles.logLocationText,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.tertiary 
                    }
                  ]}
                >
                  {log.location}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 16,
  },
  emptyTitle: {
    fontSize: 24,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 6,
    marginBottom: 24,
    gap: 12,
  },
  noticeText: {
    fontSize: 14,
    flex: 1,
  },
  trailTitle: {
    fontSize: 24,
    marginBottom: 20,
  },
  logCard: {
    padding: 16,
    borderRadius: 6,
    marginBottom: 12,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  logMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logTypeIndicator: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: 'rgba(147, 51, 234, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logDate: {
    fontSize: 14,
  },
  logContent: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 8,
  },
  logLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  logLocationText: {
    fontSize: 14,
  },
});