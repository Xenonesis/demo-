import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/context/ThemeContext';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import QuestCard from '@/components/QuestCard';
import { SkeletonList, SkeletonQuestCard } from '@/components/Skeleton';

export default function UserQuestsScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams();

  // Fetch user profile for the header
  const { data: profile } = useQuery({
    queryKey: ['public-profile', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('username, full_name')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Fetch user's quests
  const { data: userQuests = [], isLoading } = useQuery({
    queryKey: ['user-public-quests-all', id],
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
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const headerTitle = profile ? 
    `${profile.full_name || profile.username}'s Quests` : 
    'Quests';

  return (
    <SafeAreaWrapper>
      <Header showBackButton title={headerTitle} />
      
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <SkeletonList count={4} ItemSkeleton={SkeletonQuestCard} />
        ) : userQuests.length > 0 ? (
          <>
            <Text 
              style={[
                styles.countText, 
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              {userQuests.length} {userQuests.length === 1 ? 'Quest' : 'Quests'}
            </Text>
            
            {userQuests.map((quest) => (
              <QuestCard key={quest.id} quest={quest} />
            ))}
          </>
        ) : (
          <View style={styles.emptyContainer}>
            <Text 
              style={[
                styles.emptyTitle, 
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              No Quests Found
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
              This user hasn't created any quests yet.
            </Text>
          </View>
        )}
        
        <View style={styles.spacer} />
      </ScrollView>
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    gap: 16,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
  },
  countText: {
    fontSize: 16,
    marginBottom: 8,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  spacer: {
    height: 40,
  },
});