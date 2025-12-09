import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useQuests } from '@/context/QuestContext';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import QuestCard from '@/components/QuestCard';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import Button from '@/components/Button';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { SkeletonList, SkeletonQuestCard } from '@/components/Skeleton';

export default function BucketListScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  // Fetch saved quests
  const { data: savedQuests = [], refetch, isLoading } = useQuery({
    queryKey: ['bucket-list', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bucket_list')
        .select(`
          quest_id,
          quests!quest_id (
            *,
            profiles!author_id (
              id,
              full_name,
              avatar_url
            )
          )
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data.map(item => Array.isArray(item.quests) ? item.quests[0] : item.quests).filter(Boolean);
    },
    enabled: !!user?.id,
  });

  // Refresh when tab is focused
  useFocusEffect(
    useCallback(() => {
      if (user?.id) refetch();
    }, [refetch])
  );
  
  const navigateToQuests = () => {
    router.navigate('/(tabs)');
  };
  
  const EmptyBucketList = () => (
    <View style={styles.emptyContainer}>
      <Text 
        style={[
          styles.emptyTitle, 
          { 
            fontFamily: theme.fontFamily.titleBold,
            color: theme.colors.text.primary 
          }
        ]}
      >
        Your Bucket List is Empty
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
        Add quests to your bucket list to keep track of your adventure goals
      </Text>
      
      <Button
        title="Find Quests"
        onPress={navigateToQuests}
        style={styles.findButton}
      />
    </View>
  );
  
  return (
    <SafeAreaWrapper>
      <Header title="Bucket List" />
      
      <ScrollView 
        style={styles.container}
        contentContainerStyle={[
          styles.contentContainer,
          savedQuests.length === 0 && !isLoading && styles.emptyContentContainer
        ]}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <SkeletonList count={4} ItemSkeleton={SkeletonQuestCard} />
        ) : savedQuests.length > 0 ? (
          <>
            <Text 
              style={[
                styles.sectionTitle, 
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              Side Quests to Undertake
            </Text>
            
            {savedQuests.map(quest => (
              <QuestCard key={quest.id} quest={quest} />
            ))}
          </>
        ) : (
          <EmptyBucketList />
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
  },
  emptyContentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 24,
    marginBottom: 16,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  findButton: {
    minWidth: 200,
  },
  spacer: {
    height: 60,
  },
});