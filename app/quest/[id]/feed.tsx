import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Platform } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import { MapPin, Calendar, Type, Camera, Video, Link2, Crown, MoreHorizontal, CreditCard as Edit3, Trash2 } from 'lucide-react-native';
import EditLoreModal from '@/components/EditLoreModal';
import { SkeletonList, SkeletonLoreLogCard } from '@/components/Skeleton';

export default function QuestFeedScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [showMenu, setShowMenu] = useState<string | null>(null);
  const [editingLog, setEditingLog] = useState<any>(null);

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

  // Fetch lore logs (quest updates)
  const { data: loreLogs = [], refetch, isLoading } = useQuery({
    queryKey: ['quest-logs', id],
    queryFn: async () => {
      console.log('Fetching quest logs for quest:', id);
      
      // Check if current user is the quest author
      const isAuthor = quest?.author_id === user?.id;
      
      if (isAuthor) {
        // For quest authors, use RPC function to get all logs including paywalled
        const { data, error } = await supabase.rpc('get_quest_logs_for_author', { 
          p_quest_id: id,
          p_requesting_user_id: user?.id 
        });
        
        if (error) {
          console.error('RPC error:', error);
          throw error;
        }
        
        console.log('RPC data received:', data);
        
        // Format the data to match expected structure
        return data?.map((log: any) => ({
          ...log,
          author: {
            id: log.author_id,
            full_name: log.author_full_name,
            avatar_url: log.author_avatar_url
          }
        })) || [];
      } else {
        // For other users, use regular query that respects RLS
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
          .order('created_at', { ascending: false });
        
        if (error) {
          console.error('Regular query error:', error);
          throw error;
        }
        
        console.log('Regular query data received:', data);
        return data?.map(log => ({ ...log, author: log.profiles })) || [];
      }
    },
    enabled: !!id && !!user?.id && !!quest,
    staleTime: 0, // Always fetch fresh data
    cacheTime: 0, // Don't cache the data
  });

  // Check if current user is the quest author
  const isQuestAuthor = quest?.author_id === user?.id;

  const handleRefresh = async () => {
    setRefreshing(true);
    
    // Invalidate all related queries
    await queryClient.invalidateQueries({ queryKey: ['quest-logs'] });
    await queryClient.invalidateQueries({ queryKey: ['quest', id] });
    
    // Force refetch
    await refetch();
    
    setRefreshing(false);
  };

  const getLogTypeIcon = (logType: string) => {
    switch (logType) {
      case 'text':
        return <Type size={16} color={theme.colors.text.tertiary} />;
      case 'location':
        return <MapPin size={16} color={theme.colors.text.tertiary} />;
      case 'image':
        return <Camera size={16} color={theme.colors.text.tertiary} />;
      case 'video':
        return <Video size={16} color={theme.colors.text.tertiary} />;
      case 'url':
        return <Link2 size={16} color={theme.colors.text.tertiary} />;
      default:
        return <Type size={16} color={theme.colors.text.tertiary} />;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  };

  const handleEditLog = (log: any) => {
    setEditingLog(log);
    setShowMenu(null);
  };

  const handleDeleteLog = async (logId: string) => {
    try {
      console.log('Starting delete process for log:', logId);
      console.log('User ID:', user?.id);
      
      // Perform the delete operation with author_id constraint
      // This will only delete if the user owns the log
      const { error: deleteError, data: deleteData } = await supabase
        .from('lore_logs')
        .delete()
        .eq('id', logId)
        .eq('author_id', user?.id)
        .select(); // This will return the deleted rows
      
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
      await queryClient.invalidateQueries({ queryKey: ['quest-logs'] });
      await queryClient.invalidateQueries({ queryKey: ['quest-logs', id] });
      await queryClient.invalidateQueries({ queryKey: ['feed-quests'] });
      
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

  if (isLoading) {
    return (
      <SafeAreaWrapper>
        <Header showBackButton title="Quest Feed" />
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
          <SkeletonList count={5} ItemSkeleton={SkeletonLoreLogCard} />
        </ScrollView>
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper>
      <Header showBackButton title="Quest Feed" />
      
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.silver.primary}
            colors={[theme.colors.silver.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {quest && (
          <View 
            style={[
              styles.questHeader,
              { backgroundColor: theme.colors.background.secondary }
            ]}
          >
            <Image 
              source={{ uri: quest.image_url }} 
              style={styles.questImage}
              resizeMode="cover"
            />
            <View style={styles.questInfo}>
              <Text 
                style={[
                  styles.questTitle,
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                {quest.title}
              </Text>
              <View style={styles.questMeta}>
                <View style={styles.authorInfo}>
                  <Image 
                    source={{ uri: quest.author?.avatar_url || 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg' }} 
                    style={styles.authorAvatar}
                  />
                  <Text 
                    style={[
                      styles.authorName,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.text.secondary 
                      }
                    ]}
                  >
                    {user?.id === quest.author?.id ? 'You' : quest.author?.full_name || 'Unknown User'}
                  </Text>
                </View>
                <View style={styles.questStats}>
                  <Calendar size={14} color={theme.colors.text.tertiary} />
                  <Text 
                    style={[
                      styles.statText,
                      { 
                        fontFamily: theme.fontFamily.regular,
                        color: theme.colors.text.tertiary 
                      }
                    ]}
                  >
                    {formatTimeAgo(quest.created_at)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        <View style={styles.feedSection}>
          <Text 
            style={[
              styles.sectionTitle,
              { 
                fontFamily: theme.fontFamily.titleBold,
                color: theme.colors.text.primary 
              }
            ]}
          >
            Quest Updates ({loreLogs.length})
          </Text>

          {loreLogs.length === 0 ? (
            <View style={styles.emptyState}>
              <Text 
                style={[
                  styles.emptyTitle,
                  { 
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                No updates yet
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
                {user?.id === quest?.author_id 
                  ? 'Start sharing your quest journey by adding your first update!'
                  : 'This quest hasn\'t been updated yet. Check back later for updates!'
                }
              </Text>
            </View>
          ) : (
            loreLogs.map((log) => {
              // Get the actual author ID - handle both direct author_id and nested author object
              const logAuthorId = log.author_id || log.author?.id;
              const isLogOwner = user?.id === logAuthorId;
              
              console.log('Rendering log:', {
                logId: log.id,
                logAuthorId,
                userId: user?.id,
                isLogOwner
              });
              
              return (
                <View 
                  key={log.id}
                  style={[
                    styles.logCard,
                    { backgroundColor: theme.colors.background.secondary }
                  ]}
                >
                  <View style={styles.logHeader}>
                    <View style={styles.logAuthor}>
                      <Image 
                        source={{ uri: log.author?.avatar_url || 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg' }} 
                        style={styles.logAvatar}
                      />
                      <View style={styles.logAuthorInfo}>
                        <Text 
                          style={[
                            styles.logAuthorName,
                            { 
                              fontFamily: theme.fontFamily.medium,
                              color: theme.colors.text.primary 
                            }
                          ]}
                        >
                          {isLogOwner ? 'You' : log.author?.full_name || 'Unknown User'}
                        </Text>
                        <View style={styles.logMeta}>
                          {getLogTypeIcon(log.log_type)}
                          <Text 
                            style={[
                              styles.logTime,
                              { 
                                fontFamily: theme.fontFamily.regular,
                                color: theme.colors.text.tertiary 
                              }
                            ]}
                          >
                            {formatTimeAgo(log.created_at)}
                          </Text>
                        </View>
                      </View>
                    </View>
                    
                    <View style={styles.logActions}>
                    {log.is_paywalled && (
                      <Crown size={16} color={theme.colors.silver.primary} />
                    )}
                      
                      {/* Show edit/delete menu for log owner */}
                      {isLogOwner && (
                        <View style={styles.menuContainer}>
                          <TouchableOpacity
                            style={styles.menuButton}
                            onPress={() => setShowMenu(showMenu === log.id ? null : log.id)}
                          >
                            <MoreHorizontal size={16} color={theme.colors.text.tertiary} />
                          </TouchableOpacity>
                          
                          {showMenu === log.id && (
                            <View 
                              style={[
                                styles.menu,
                                { backgroundColor: theme.colors.background.primary }
                              ]}
                            >
                              <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => handleEditLog(log)}
                              >
                                <Edit3 size={14} color={theme.colors.text.primary} />
                                <Text style={[styles.menuItemText, { color: theme.colors.text.primary }]}>Edit</Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => confirmDelete(log.id)}
                              >
                                <Trash2 size={14} color={theme.colors.accent.error} />
                                <Text style={[styles.menuItemText, { color: theme.colors.accent.error }]}>Delete</Text>
                              </TouchableOpacity>
                            </View>
                          )}
                        </View>
                      )}
                    </View>
                  </View>

                  {/* Show subscriber-only badge for quest authors */}
                  {log.is_paywalled && isQuestAuthor && (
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

                  <View style={styles.logContent}>
                    {(log.image_url || log.media_url) && (
                      <Image 
                        source={{ uri: log.image_url || log.media_url }} 
                        style={styles.logMedia}
                        resizeMode="cover"
                        onError={(error) => {
                          console.log('Image failed to load:', {
                            error: error.nativeEvent.error,
                            imageUrl: log.image_url,
                            mediaUrl: log.media_url,
                            logId: log.id
                          });
                        }}
                      />
                    )}
                    
                    <Text 
                      style={[
                        styles.logText,
                        { 
                          fontFamily: theme.fontFamily.regular,
                          color: theme.colors.text.primary 
                        }
                      ]}
                    >
                      {log.content}
                    </Text>

                    {log.location && (
                      <View style={styles.logLocation}>
                        <MapPin size={14} color={theme.colors.text.tertiary} />
                        <Text 
                          style={[
                            styles.locationText,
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

                    {log.url && (
                      <TouchableOpacity 
                        style={[
                          styles.urlCard,
                          { backgroundColor: theme.colors.background.tertiary }
                        ]}
                        onPress={() => {
                          // Open URL in browser
                          if (typeof window !== 'undefined') {
                            window.open(log.url, '_blank');
                          }
                        }}
                      >
                        <Link2 size={16} color={theme.colors.silver.primary} />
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
                            {log.url_title || log.url}
                          </Text>
                          {log.url_description && (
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
                              {log.url_description}
                            </Text>
                          )}
                        </View>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
      
      <EditLoreModal
        visible={!!editingLog}
        onClose={() => setEditingLog(null)}
        log={editingLog}
        onUpdate={refetch}
      />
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
  },
  questHeader: {
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 24,
  },
  questImage: {
    width: '100%',
    height: 120,
  },
  questInfo: {
    padding: 16,
  },
  questTitle: {
    fontSize: 20,
    marginBottom: 12,
  },
  questMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorAvatar: {
    width: 24,
    height: 24,
    borderRadius: 6,
    marginRight: 8,
  },
  authorName: {
    fontSize: 14,
  },
  questStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
  },
  feedSection: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 24,
    marginBottom: 8,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 18,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  logCard: {
    borderRadius: 6,
    padding: 16,
    marginBottom: 12,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  logAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logAvatar: {
    width: 32,
    height: 32,
    borderRadius: 8,
    marginRight: 12,
  },
  logAuthorInfo: {
    flex: 1,
  },
  logAuthorName: {
    fontSize: 14,
    marginBottom: 2,
  },
  logMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  logTime: {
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
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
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
  logContent: {
    gap: 12,
  },
  logMedia: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  logText: {
    fontSize: 16,
    lineHeight: 24,
  },
  logLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
  subscriberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 8,
    gap: 4,
  },
  subscriberBadgeText: {
    fontSize: 12,
  },
});