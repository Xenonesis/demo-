import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Plus, Sparkles, SquarePen as PenSquare } from 'lucide-react-native';
import QuestCard from '@/components/QuestCard';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import { useRouter, useNavigation } from 'expo-router';
import { useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { SkeletonList, SkeletonQuestCard } from '@/components/Skeleton';

export default function QuestsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const [showOptions, setShowOptions] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const queryClient = useQueryClient();

  const { data: quests = [], isLoading, refetch } = useQuery({
    queryKey: ['user-quests', user?.id],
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
        .eq('author_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });
  
  // Refresh when tab is focused
  useFocusEffect(
    useCallback(() => {
      if (user?.id) refetch();
    }, [refetch, user?.id])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const handleCreateQuest = () => {
    setShowOptions(false);
    router.push('/quests/create');
  };
  
  const handleGenerateQuest = () => {
    setShowOptions(false);
    router.push('/quests/generate');
  };
  
  return (
    <SafeAreaWrapper>
      <Header 
        title="Quests" 
        rightComponent={
          <TouchableOpacity 
            style={[
              styles.addButton,
              { backgroundColor: theme.colors.silver.primary }
            ]}
            activeOpacity={0.8}
            onPress={() => setShowOptions(!showOptions)}
          >
            <Plus size={20} color={theme.colors.text.primary} />
          </TouchableOpacity>
        }
      />
      
      {showOptions && (
        <View 
          style={[
            styles.optionsContainer,
            { backgroundColor: theme.colors.background.secondary }
          ]}
        >
          <TouchableOpacity
            style={styles.option}
            onPress={handleCreateQuest}
          >
            <PenSquare size={20} color={theme.colors.text.primary} />
            <Text 
              style={[
                styles.optionText,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Create Quest
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.option}
            onPress={handleGenerateQuest}
          >
            <Sparkles size={20} color={theme.colors.text.primary} />
            <Text 
              style={[
                styles.optionText,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Generate Quest
            </Text>
          </TouchableOpacity>
        </View>
      )}
      
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.silver.primary}
            colors={[theme.colors.silver.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <SkeletonList count={4} ItemSkeleton={SkeletonQuestCard} />
        ) : quests.length > 0 ? (
          quests.map((quest) => (
            <QuestCard key={quest.id} quest={quest} />
          ))
        ) : (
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
              No Quests Yet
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
              Create your first quest to start your journey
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
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsContainer: {
    position: 'absolute',
    top: 100,
    right: 16,
    borderRadius: 6,
    padding: 8,
    zIndex: 1,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  optionText: {
    fontSize: 16,
  },
  spacer: {
    height: 60,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 24,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
});