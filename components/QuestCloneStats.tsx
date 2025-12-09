import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Users, TrendingUp } from 'lucide-react-native';

interface QuestCloneStatsProps {
  questId: string;
  onViewCloners?: () => void;
}

export default function QuestCloneStats({ questId, onViewCloners }: QuestCloneStatsProps) {
  const theme = useTheme();

  // Fetch clone statistics
  const { data: cloneStats } = useQuery({
    queryKey: ['quest-clone-stats', questId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_quest_clone_stats', {
        quest_id: questId
      });

      if (error) throw error;
      return data?.[0] || { total_clones: 0, recent_cloners: [] };
    },
    enabled: !!questId,
  });

  if (!cloneStats || cloneStats.total_clones === 0) {
    return null;
  }

  const totalClones = Number(cloneStats.total_clones);
  const recentCloners = cloneStats.recent_cloners || [];

  return (
    <View 
      style={[
        styles.container,
        { backgroundColor: theme.colors.background.secondary }
      ]}
    >
      <View style={styles.header}>
        <View style={styles.statsInfo}>
          <Users size={20} color={theme.colors.silver.primary} />
          <Text 
            style={[
              styles.statsText,
              { 
                fontFamily: theme.fontFamily.medium,
                color: theme.colors.text.primary 
              }
            ]}
          >
            {totalClones} {totalClones === 1 ? 'person has' : 'people have'} taken on this quest
          </Text>
        </View>
        
        {totalClones > 3 && (
          <View style={styles.trendingBadge}>
            <TrendingUp size={14} color={theme.colors.accent.success} />
            <Text 
              style={[
                styles.trendingText,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.accent.success 
                }
              ]}
            >
              Trending
            </Text>
          </View>
        )}
      </View>

      {recentCloners.length > 0 && (
        <View style={styles.clonersSection}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.clonersScroll}
          >
            {recentCloners.slice(0, 6).map((cloner: any, index: number) => (
              <TouchableOpacity
                key={cloner.id}
                style={[
                  styles.clonerItem,
                  { backgroundColor: theme.colors.background.tertiary }
                ]}
                onPress={onViewCloners}
              >
                <Image 
                  source={{ uri: cloner.avatar_url || 'https://www.gravatar.com/avatar?d=mp' }}
                  style={styles.clonerAvatar}
                />
                <Text 
                  style={[
                    styles.clonerName,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                  numberOfLines={1}
                >
                  {cloner.full_name || cloner.username}
                </Text>
              </TouchableOpacity>
            ))}
            
            {totalClones > 6 && (
              <TouchableOpacity
                style={[
                  styles.moreItem,
                  { backgroundColor: theme.colors.background.tertiary }
                ]}
                onPress={onViewCloners}
              >
                <Text 
                  style={[
                    styles.moreText,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  +{totalClones - 6}
                </Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 6,
    padding: 16,
    marginVertical: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statsInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  statsText: {
    fontSize: 14,
    flex: 1,
  },
  trendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    gap: 4,
  },
  trendingText: {
    fontSize: 12,
  },
  clonersSection: {
    marginTop: 8,
  },
  clonersScroll: {
    paddingRight: 16,
  },
  clonerItem: {
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    marginRight: 8,
    minWidth: 60,
  },
  clonerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 8,
    marginBottom: 4,
  },
  clonerName: {
    fontSize: 10,
    textAlign: 'center',
  },
  moreItem: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    borderRadius: 8,
    minWidth: 60,
    height: 56,
  },
  moreText: {
    fontSize: 12,
  },
});