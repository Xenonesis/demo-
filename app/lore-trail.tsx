import React, { useState } from 'react';

// Define LoreLog type
type LoreLog = {
  id: string;
  title?: string; // Generated from content if needed
  content?: string;
  latitude?: number;
  longitude?: number;
  location?: string; // As per database schema
  media_url?: string;
  quest_id: string;
  created_at: string;
  log_type?: string; // From database
  type?: 'Legendary' | 'Personal' | 'Rerun'; // Normalized value for UI
  author_id?: string;
  author?: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
  };
  quest?: {
    id: string;
    title: string;
    type?: string;
  };
  isQuestLocation?: boolean;
  isLoreLog?: boolean;
  mood?: string;
  weather?: string;
  image_url?: string;
};
import { 
  View, 
  Text, 
  StyleSheet,
  Dimensions,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/Skeleton';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import { Share, ChevronDown, ChevronUp, MapPin } from 'lucide-react-native';
import LoreTrailMap from '@/components/LoreTrailMap';

const { width } = Dimensions.get('window');

export default function LoreTrailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const [showDetails, setShowDetails] = useState(false);
  const { user_id } = useLocalSearchParams();
  
  // Make sure we're using the correct user ID
  const userId = user_id || user?.id;
  console.log('Current userId being used:', userId);
  
  // Hardcode the userId if needed for testing - uncomment this if map still shows no data
  // const userId = '19673595-c815-4131-abb1-a08d6645272a';
  
  // Fetch user quests with location data
  console.log('Fetching data for userId:', userId);
  const { data: userQuests = [], isLoading: questsLoading } = useQuery({
    queryKey: ['user-quests', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('quests')
        .select(`
          id,
          title,
          status,
          created_at
        `)
        .eq('author_id', userId)
        .in('status', ['completed', 'on_quest'])
        .order('created_at', { ascending: false });

      console.log('Query params for user quests:', { userId });

      if (error) {
        console.error('Error fetching user quests:', error);
        throw error;
      }
      console.log('User quests data:', data);
      return data || [];
    },
    enabled: !!userId,
  });

  // Fetch quests with location data
  const { data: questLocations = [], isLoading: questLocationsLoading } = useQuery({
    queryKey: ['quest-locations', userId],
    queryFn: async () => {
      if (!userQuests || userQuests.length === 0) {
        console.log('No user quests found, skipping quest locations fetch');
        return [];
      }
      
      const questIds = userQuests.map(quest => quest.id);
      
      // Fetch quests with location data
      const { data, error } = await supabase
        .from('quests')
        .select(`
          id,
          title,
          type,
          location,
          created_at,
          profiles!author_id (
            id,
            full_name,
            avatar_url
          )
        `)
        .in('id', questIds)
        .not('location', 'is', null) // Filter for quests with location data
        .order('created_at', { ascending: true });

      if (error) throw error;
      
      // Process quest locations data
      console.log('Processing quest locations, count:', data?.length || 0);
      return data?.map((quest: any) => {
        const questWithAuthor = { ...quest, author: quest.profiles };
        // For quests, we need to use geolocation services based on location name
        // since we don't have direct latitude/longitude in the quests table
        let latitude = null;
        let longitude = null;
        
        // Since we don't have coordinates in the quest table, we'll use a hardcoded
        // approach for demo purposes. In a real app, you'd use a geocoding service.
        if (quest.location) {
          // Hardcoded common locations (just for demonstration)
          const locationMap: Record<string, {lat: number, lng: number}> = {
            'Vienna': { lat: 48.2082, lng: 16.3738 },
            'Budapest': { lat: 47.4979, lng: 19.0402 },
            'Morocco': { lat: 31.7917, lng: -7.0926 },
            'Mongolia': { lat: 46.8625, lng: 103.8467 },
            'Japan': { lat: 36.2048, lng: 138.2529 },
            'Sicily': { lat: 37.5994, lng: 14.0154 },
            'Scotland': { lat: 56.4907, lng: -4.2026 },
            'Eastern Europe': { lat: 50.0596, lng: 19.9454 }
          };
          
          // Try to find coordinates based on the location text
          Object.entries(locationMap).forEach(([key, coords]) => {
            if (quest.location.includes(key)) {
              latitude = coords.lat;
              longitude = coords.lng;
            }
          });
        }
        
        // If we found or assigned coordinates, add this quest to the map
        if (latitude && longitude) {
          return {
            id: quest.id,
            title: quest.title || 'Quest Location',
            content: `Quest: ${quest.title}`,
            latitude: Number(latitude),
            longitude: Number(longitude),
            location: quest.location,  // Use location instead of location_name
            quest_id: quest.id,
            created_at: quest.created_at,
            type: quest.type === 'legendary' ? 'Legendary' : quest.type || 'Personal',
            author_id: questWithAuthor.author?.id,
            author: questWithAuthor.author,
            isQuestLocation: true
          } as LoreLog;
        }
        return null;
      }).filter(Boolean) || [];
    },
    enabled: !!userId && userQuests.length > 0,
  });
  
  // Fetch all lore logs with location data across all user quests
  const { data: loreLogLocations = [], isLoading: loreLogsLoading } = useQuery({
    queryKey: ['lore-log-locations', userId],
    queryFn: async () => {
      if (!userQuests || userQuests.length === 0) {
        console.log('No user quests found, skipping quest locations fetch');
        return [];
      }
      
      const questIds = userQuests.map(quest => quest.id);
      
      const { data, error } = await supabase
        .from('lore_logs')
        .select(`
          id,
          content,
          latitude,
          longitude,
          location,
          log_type,
          media_url,
          author_id,
          quest_id,
          created_at,
          profiles!author_id (
            id,
            full_name,
            avatar_url
          ),
          quests!quest_id (
            id,
            title,
            type
          )
        `)
        .in('quest_id', questIds)
        // Filter for logs with either latitude/longitude or location
        .or('latitude.not.is.null,longitude.not.is.null,location.not.is.null')
        .order('created_at', { ascending: true});

      if (error) throw error;
      
      // Process data to add quest type information
      console.log('Processing lore log locations, count:', data?.length || 0);
      const processedData = data?.map((log: any) => {
        const logWithAuthor = { 
          ...log, 
          author: log.profiles,
          quest: Array.isArray(log.quests) ? log.quests[0] : log.quests
        };
        // Determine if this quest is legendary based on some criteria
        const isLegendary = logWithAuthor.quest?.type?.toLowerCase() === 'legendary' || 
                          (log.content && log.content.toLowerCase().includes('legendary'));
                           
        // Make a title for the log based on content
        const title = log.content ? 
          (log.content.length > 30 ? log.content.substring(0, 30) + '...' : log.content) : 
          'Location Log';
        
        // Use log_type from database if available, otherwise normalize a type for display
        const displayType = log.log_type || (isLegendary ? 'Legendary' : log.quest?.type || 'Personal');
        
        return {
          ...logWithAuthor,
          title: title,
          type: displayType,  // Use the normalized display type
          latitude: log.latitude ? Number(log.latitude) : undefined,
          longitude: log.longitude ? Number(log.longitude) : undefined,
          isLoreLog: true
        } as LoreLog;
      }) || [];
      
      return processedData;
    },
    enabled: !!userId && userQuests.length > 0,
  });
  
  // Combine all location data
  const isLoading = questLocationsLoading || loreLogsLoading;
  
  // Debug more details about what data we actually have
  console.log('Quest locations raw data examples:', questLocations.slice(0, 2));
  console.log('Lore log locations raw data examples:', loreLogLocations.slice(0, 2));
  
  // Begin with more permissive filtering to catch more potential locations
  // We'll look for records with ANY location data, not just perfect coordinates
  const partialQuestLocations = questLocations.filter(loc => 
    loc && loc.location);
    
  const partialLoreLogLocations = loreLogLocations.filter(loc => 
    loc && (loc.latitude || loc.longitude || loc.location));
  
  console.log('Quest locations with any location data:', partialQuestLocations.length);
  console.log('Lore locations with any location data:', partialLoreLogLocations.length);
  
  // Now filter for locations with fully valid coordinates for the map
  const validQuestLocations = questLocations.filter(loc => 
    loc && loc.latitude && loc.longitude && 
    !isNaN(loc.latitude) && !isNaN(loc.longitude));
    
  const validLoreLogLocations = loreLogLocations.filter(loc => 
    loc && loc.latitude && loc.longitude && 
    !isNaN(loc.latitude) && !isNaN(loc.longitude));
  
  console.log('Valid quest locations with complete coordinates:', validQuestLocations.length);
  console.log('Valid lore log locations with complete coordinates:', validLoreLogLocations.length);
  
  // First try to use locations with complete coordinate data
  let locationData = [...validQuestLocations, ...validLoreLogLocations];
  
  // If no valid locations found, fall back to using any location data we have
  if (locationData.length === 0 && (partialQuestLocations.length > 0 || partialLoreLogLocations.length > 0)) {
    console.log('No fully valid coordinates found, using partial location data as fallback');
    locationData = [...partialQuestLocations, ...partialLoreLogLocations];
  }
  
  console.log('Combined location data:', {
    questLocations: questLocations.length,
    loreLogLocations: loreLogLocations.length,
    totalLocations: locationData.length
  });
  
  // Debug any potential issues with location data
  if (locationData.length === 0) {
    console.log('No locations found! Check quest status and location fields');
    console.log('First few quests:', userQuests.slice(0, 3));
  }

  // Calculate stats
  const stats = {
    totalLocations: locationData.length,
    countries: [...new Set(locationData.filter(Boolean).map(loc => loc?.location?.split(', ').pop()).filter(Boolean))].length,
    distanceTraveled: calculateDistance(locationData.filter(Boolean) as LoreLog[]),
    legendaryCount: locationData.filter(loc => loc && loc.type === 'Legendary').length,
  };

  function calculateDistance(locations: LoreLog[]): number {
    // This is a placeholder for actual distance calculation
    // In a real implementation, we would calculate actual travel distance
    if (locations.length < 2) return 0;
    
    // Simple approximation for demonstration
    let totalDistance = 0;
    for (let i = 1; i < locations.length; i++) {
      const prev = locations[i - 1];
      const curr = locations[i];
      if (prev && curr && prev.latitude && prev.longitude && curr.latitude && curr.longitude) {
        totalDistance += haversineDistance(
          prev.latitude, prev.longitude,
          curr.latitude, curr.longitude
        );
      }
    }
    
    return Math.round(totalDistance);
  }

  function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    // Calculate the great circle distance between two points
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  }

  if (questsLoading || isLoading) {
    return (
      <SafeAreaWrapper>
        <Header showBackButton title="Lore Trail Map" />
        <View style={{ flex: 1, padding: 16 }}>
          {/* Map skeleton */}
          <View style={{ marginBottom: 16 }}>
            <Skeleton width="100%" height={400} borderRadius={12} />
          </View>
          
          {/* Quest selector skeleton */}
          <View style={{ marginBottom: 16 }}>
            <Skeleton width="40%" height={20} style={{ marginBottom: 12 }} />
            <Skeleton width="100%" height={50} borderRadius={8} />
          </View>
          
          {/* Timeline items skeleton */}
          <View style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Skeleton width={40} height={40} borderRadius={20} style={{ marginRight: 12 }} />
              <View style={{ flex: 1 }}>
                <Skeleton width="70%" height={18} style={{ marginBottom: 6 }} />
                <Skeleton width="50%" height={14} />
              </View>
            </View>
            
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Skeleton width={40} height={40} borderRadius={20} style={{ marginRight: 12 }} />
              <View style={{ flex: 1 }}>
                <Skeleton width="80%" height={18} style={{ marginBottom: 6 }} />
                <Skeleton width="40%" height={14} />
              </View>
            </View>
            
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Skeleton width={40} height={40} borderRadius={20} style={{ marginRight: 12 }} />
              <View style={{ flex: 1 }}>
                <Skeleton width="65%" height={18} style={{ marginBottom: 6 }} />
                <Skeleton width="45%" height={14} />
              </View>
            </View>
          </View>
        </View>
      </SafeAreaWrapper>
    );
  }

  if (locationData.length === 0) {
    return (
      <SafeAreaWrapper>
        <Header showBackButton title="Lore Trail Map" />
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
            No Journey Map Yet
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
            Start adding location-based updates to your quests to build your lore trail!
          </Text>
        </View>
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper>
      <Header 
        showBackButton 
        title="Lore Trail Map" 
      />
      <View style={{ position: 'absolute', right: 16, top: 50, zIndex: 10 }}>
        <TouchableOpacity 
          onPress={() => {
            // Share functionality would go here
            alert('Share map feature coming soon!');
          }}
        >
          <Share size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
      </View>
      
      {/* Journey Stats Summary */}
      <TouchableOpacity 
        style={[
          styles.statsContainer,
          { backgroundColor: theme.colors.background.secondary }
        ]}
        onPress={() => setShowDetails(!showDetails)}
        activeOpacity={0.8}
      >
        <View style={styles.statsHeader}>
          <Text 
            style={[
              styles.statsTitle,
              { 
                fontFamily: theme.fontFamily.medium,
                color: theme.colors.text.primary 
              }
            ]}
          >
            Your Journey Stats
          </Text>
          {showDetails ? 
            <ChevronUp size={20} color={theme.colors.text.tertiary} /> : 
            <ChevronDown size={20} color={theme.colors.text.tertiary} />
          }
        </View>
        
        {showDetails && (
          <View style={styles.statsDetails}>
            <View style={styles.statRow}>
              <View style={styles.statItem}>
                <Text 
                  style={[
                    styles.statValue,
                    { color: theme.colors.silver.primary }
                  ]}
                >
                  {stats.totalLocations}
                </Text>
                <Text 
                  style={[
                    styles.statLabel,
                    { color: theme.colors.text.secondary }
                  ]}
                >
                  Locations
                </Text>
              </View>
              
              <View style={styles.statItem}>
                <Text 
                  style={[
                    styles.statValue,
                    { color: theme.colors.silver.light }
                  ]}
                >
                  {stats.countries}
                </Text>
                <Text 
                  style={[
                    styles.statLabel,
                    { color: theme.colors.text.secondary }
                  ]}
                >
                  Countries
                </Text>
              </View>
              
              <View style={styles.statItem}>
                <Text 
                  style={[
                    styles.statValue,
                    { color: theme.colors.accent.success }
                  ]}
                >
                  {stats.distanceTraveled}km
                </Text>
                <Text 
                  style={[
                    styles.statLabel,
                    { color: theme.colors.text.secondary }
                  ]}
                >
                  Distance
                </Text>
              </View>
              
              <View style={styles.statItem}>
                <Text 
                  style={[
                    styles.statValue,
                    { color: theme.colors.accent.warning }
                  ]}
                >
                  {stats.legendaryCount}
                </Text>
                <Text 
                  style={[
                    styles.statLabel,
                    { color: theme.colors.text.secondary }
                  ]}
                >
                  Legendary
                </Text>
              </View>
            </View>
          </View>
        )}
      </TouchableOpacity>
      
      {/* Interactive Map */}
      <LoreTrailMap locations={locationData.filter(Boolean) as any} />
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  emptyTitle: {
    fontSize: 22,
    marginTop: 16,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
    maxWidth: '80%',
  },
  statsContainer: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    borderRadius: 6,
    padding: 12,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statsTitle: {
    fontSize: 16,
  },
  statsDetails: {
    marginTop: 12,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    width: (width - 80) / 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
});
