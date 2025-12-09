import React, { useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput,
  ScrollView,
  Dimensions,
  Keyboard,
  Modal
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import { X, Search as SearchIcon, SlidersHorizontal, Crown } from 'lucide-react-native';

const { height } = Dimensions.get('window');
const MODAL_HEIGHT = height * 0.85;

interface SearchModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function SearchModal({ visible, onClose }: SearchModalProps) {
  const theme = useTheme();
  const router = useRouter();
  const [activeFilter, setActiveFilter] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [debouncedQuery, setDebouncedQuery] = React.useState('');

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Search regular quests
  const { data: questResults = [], isLoading: questsLoading } = useQuery({
    queryKey: ['search-quests', debouncedQuery, activeFilter],
    queryFn: async () => {
      let query = supabase
        .from('quests')
        .select(`
          *,
          profiles!author_id (
            id,
            full_name,
            avatar_url
          )
        `)
        .order('created_at', { ascending: false });

      // Add search filter
      if (debouncedQuery) {
        query = query.or(`title.ilike.%${debouncedQuery}%,description.ilike.%${debouncedQuery}%`);
      }

      // Add tag filter
      if (activeFilter) {
        query = query.eq('type', activeFilter);
      }

      const { data, error } = await query.limit(8);
      if (error) throw error;
      return data?.map(quest => ({ ...quest, author: quest.profiles, type: 'quest' })) || [];
    },
    enabled: visible && (!!debouncedQuery || !!activeFilter),
  });

  // Search legendary quests
  const { data: legendaryResults = [], isLoading: legendaryLoading } = useQuery({
    queryKey: ['search-legendary', debouncedQuery],
    queryFn: async () => {
      let query = supabase
        .from('legendary_quests')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      // Add search filter
      if (debouncedQuery) {
        query = query.or(`title.ilike.%${debouncedQuery}%,description.ilike.%${debouncedQuery}%`);
      }

      const { data, error } = await query.limit(4);
      if (error) throw error;
      return data?.map(quest => ({ ...quest, type: 'legendary' })) || [];
    },
    enabled: visible && !!debouncedQuery,
  });

  // Combine results
  const searchResults = [...legendaryResults, ...questResults];
  const isLoading = questsLoading || legendaryLoading;

  const navigateToQuest = (questId: string, questType: string) => {
    if (questType === 'legendary') {
      router.push(`/legendary-quest/${questId}`);
    } else {
      router.push(`/quest/${questId}`);
    }
    onClose();
  };
  
  const filters = [
    'Adventure', 'Creative', 'Fitness', 'Food', 'Learning',
    'Nature', 'Social', 'Travel', 'Wellness'
  ];
  
  const handleClose = () => {
    Keyboard.dismiss();
    onClose();
  };
  
  const handleFilterPress = (filter: string) => {
    setActiveFilter(activeFilter === filter ? null : filter);
  };

  const formatPrice = (price: number) => {
    if (price >= 1000) {
      return `€${(price / 1000).toFixed(0)}k`;
    }
    return `€${price.toLocaleString()}`;
  };
  
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View 
          style={[
            styles.modal,
            theme.shadows.modal,
            { backgroundColor: theme.colors.background.primary }
          ]}
        >
          <View style={styles.header}>
            <View style={styles.searchContainer}>
              <SearchIcon 
                size={20} 
                color={theme.colors.text.tertiary}
                style={styles.searchIcon}
              />
              <TextInput
                style={[
                  styles.searchInput,
                  { 
                    color: theme.colors.text.primary,
                    fontFamily: theme.fontFamily.regular
                  }
                ]}
                placeholder="Search side quests..."
                placeholderTextColor={theme.colors.text.tertiary}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus={visible}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity 
                  onPress={() => setSearchQuery('')}
                  style={styles.clearButton}
                >
                  <X size={16} color={theme.colors.text.tertiary} />
                </TouchableOpacity>
              )}
            </View>
            
            <TouchableOpacity 
              onPress={handleClose}
              style={[
                styles.closeButton,
                { backgroundColor: theme.colors.background.secondary }
              ]}
            >
              <X size={20} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.filtersContainer}>
            <View style={styles.filterHeader}>
              <Text 
                style={[
                  styles.filtersTitle,
                  {
                    color: theme.colors.text.primary,
                    fontFamily: theme.fontFamily.medium
                  }
                ]}
              >
                Filters
              </Text>
              <SlidersHorizontal size={16} color={theme.colors.text.primary} />
            </View>
            
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersScroll}
            >
              {filters.map((filter) => (
                <TouchableOpacity
                  key={filter}
                  onPress={() => handleFilterPress(filter)}
                  style={[
                    styles.filterChip,
                    activeFilter === filter && {
                      backgroundColor: theme.colors.silver.primary,
                    },
                    activeFilter !== filter && {
                      backgroundColor: theme.colors.background.secondary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      {
                        color: activeFilter === filter
                          ? theme.colors.text.primary
                          : theme.colors.text.secondary,
                        fontFamily: theme.fontFamily.medium,
                      },
                    ]}
                  >
                    {filter}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          
          <ScrollView style={styles.content}>
            {!searchQuery && !activeFilter ? (
              <>
                <Text 
                  style={[
                    styles.recentTitle,
                    {
                      color: theme.colors.text.primary,
                      fontFamily: theme.fontFamily.medium
                    }
                  ]}
                >
                  Recent Searches
                </Text>
                
                {['Mountain Climbing', 'Learn Piano', 'Cook Italian'].map((search) => (
                  <TouchableOpacity 
                    key={search}
                    style={[
                      styles.recentItem,
                      { backgroundColor: theme.colors.background.secondary }
                    ]}
                  >
                    <Text 
                      style={[
                        styles.recentText,
                        {
                          color: theme.colors.text.primary,
                          fontFamily: theme.fontFamily.regular
                        }
                      ]}
                    >
                      {search}
                    </Text>
                  </TouchableOpacity>
                ))}
              </>
            ) : (
              <>
                <Text 
                  style={[
                    styles.resultsTitle,
                    {
                      color: theme.colors.text.primary,
                      fontFamily: theme.fontFamily.medium
                    }
                  ]}
                >
                  {isLoading ? 'Searching...' : `${searchResults.length} Results`}
                </Text>
                
                {searchResults.map((quest) => (
                  <TouchableOpacity 
                    key={`${quest.type}-${quest.id}`}
                    style={[
                      styles.resultItem,
                      { backgroundColor: theme.colors.background.secondary },
                      quest.type === 'legendary' && styles.legendaryResult
                    ]}
                    onPress={() => navigateToQuest(quest.id, quest.type)}
                  >
                    <View style={styles.resultContent}>
                      <View style={styles.resultHeader}>
                        <Text 
                          style={[
                            styles.resultTitle,
                            {
                              color: theme.colors.text.primary,
                              fontFamily: theme.fontFamily.medium
                            }
                          ]}
                          numberOfLines={1}
                        >
                          {quest.title}
                        </Text>
                        
                        {quest.type === 'legendary' && (
                          <View style={styles.legendaryBadge}>
                            <Crown size={14} color={theme.colors.silver.primary} />
                            <Text 
                              style={[
                                styles.legendaryBadgeText,
                                { 
                                  fontFamily: theme.fontFamily.medium,
                                  color: theme.colors.silver.primary 
                                }
                              ]}
                            >
                              LEGENDARY
                            </Text>
                          </View>
                        )}
                      </View>
                      
                      <Text 
                        style={[
                          styles.resultDescription,
                          {
                            color: theme.colors.text.secondary,
                            fontFamily: theme.fontFamily.regular
                          }
                        ]}
                        numberOfLines={2}
                      >
                        {quest.description}
                      </Text>
                      
                      <View style={styles.resultMeta}>
                        {quest.type === 'legendary' ? (
                          <Text 
                            style={[
                              styles.resultPrice,
                              {
                                color: theme.colors.silver.primary,
                                fontFamily: theme.fontFamily.medium
                              }
                            ]}
                          >
                            {formatPrice(quest.price)}
                          </Text>
                        ) : (
                          <>
                            <Text 
                              style={[
                                styles.resultType,
                                {
                                  color: theme.colors.text.tertiary,
                                  fontFamily: theme.fontFamily.regular
                                }
                              ]}
                            >
                              {quest.type}
                            </Text>
                            <Text 
                              style={[
                                styles.resultLocation,
                                {
                                  color: theme.colors.text.tertiary,
                                  fontFamily: theme.fontFamily.regular
                                }
                              ]}
                            >
                              {quest.location}
                            </Text>
                          </>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modal: {
    height: MODAL_HEIGHT,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    zIndex: 1,
  },
  searchInput: {
    flex: 1,
    height: 44,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 6,
    paddingHorizontal: 40,
    fontSize: 16,
  },
  clearButton: {
    position: 'absolute',
    right: 12,
    padding: 4,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filtersContainer: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  filterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  filtersTitle: {
    fontSize: 16,
    marginRight: 8,
  },
  filtersScroll: {
    paddingRight: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
  },
  filterText: {
    fontSize: 14,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  recentTitle: {
    fontSize: 16,
    marginBottom: 12,
  },
  recentItem: {
    padding: 16,
    borderRadius: 6,
    marginBottom: 8,
  },
  recentText: {
    fontSize: 14,
  },
  resultsTitle: {
    fontSize: 16,
    marginBottom: 16,
  },
  resultItem: {
    padding: 16,
    borderRadius: 6,
    marginBottom: 12,
  },
  legendaryResult: {
    borderWidth: 1,
    borderColor: 'rgba(147, 51, 234, 0.3)',
  },
  resultContent: {
    gap: 4,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  resultTitle: {
    fontSize: 16,
    flex: 1,
    marginRight: 8,
  },
  legendaryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(147, 51, 234, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  legendaryBadgeText: {
    fontSize: 10,
    letterSpacing: 0.5,
  },
  resultDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  resultMeta: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 12,
  },
  resultType: {
    fontSize: 12,
  },
  resultLocation: {
    fontSize: 12,
  },
  resultPrice: {
    fontSize: 14,
  },
});