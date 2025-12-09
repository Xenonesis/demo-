import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  Dimensions,
  Animated,
  Image
} from 'react-native';
import MapView, { Marker, Polyline, Callout, PROVIDER_GOOGLE } from 'react-native-maps';
import { useTheme } from '@/context/ThemeContext';
import { MapPin, Play, Pause, Clock, Award, Map } from 'lucide-react-native';
import { format } from 'date-fns';
import { Skeleton } from './Skeleton';

const { width, height } = Dimensions.get('window');

type LoreLocation = {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  content?: string;
  description?: string;
  location_name?: string;
  media_url?: string;
  quest_id: string;
  created_at: string;
  type?: 'Legendary' | 'Personal' | 'Rerun';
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
    image_url?: string;
    location?: string;
  };
};

type LoreTrailMapProps = {
  locations: LoreLocation[];
  isLoading?: boolean;
};

export default function LoreTrailMap({ locations, isLoading = false }: LoreTrailMapProps) {
  const theme = useTheme();
  const mapRef = useRef<MapView | null>(null);
  const scrollViewRef = useRef<ScrollView | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const animationValue = useRef(new Animated.Value(0)).current;
  
  // Group locations by quest_id
  const locationsByQuest = locations.reduce<Record<string, LoreLocation[]>>((acc, location) => {
    const questId = location.quest_id;
    if (!acc[questId]) {
      acc[questId] = [];
    }
    acc[questId].push(location);
    return acc;
  }, {});
  
  // Sort locations by date
  const sortedLocations = [...locations].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
  
  // For each quest, sort its locations by date
  Object.keys(locationsByQuest).forEach(questId => {
    locationsByQuest[questId].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
  });
  
  useEffect(() => {
    if (isPlaying && currentIndex < sortedLocations.length - 1) {
      const timer = setTimeout(() => {
        setCurrentIndex(currentIndex + 1);
        animateToLocation(sortedLocations[currentIndex + 1].id);
      }, 2000); // Move to next location every 2 seconds
      
      return () => clearTimeout(timer);
    } else if (currentIndex === sortedLocations.length - 1) {
      setIsPlaying(false);
    }
  }, [isPlaying, currentIndex, sortedLocations]);
  
  const animateToLocation = (locationId: string) => {
    const locationIndex = sortedLocations.findIndex(loc => loc.id === locationId);
    if (locationIndex !== -1) {
      // Update timeline scroll position
      scrollViewRef.current?.scrollTo({
        x: locationIndex * (width * 0.25),
        animated: true
      });
      
      // Update map position
      const location = sortedLocations[locationIndex];
      mapRef.current?.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }, 500);
      
      // Update selected state
      setSelectedLocation(locationId);
      setCurrentIndex(locationIndex);
    }
  };
  
  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
    if (!isPlaying && currentIndex === sortedLocations.length - 1) {
      // If at the end, restart
      setCurrentIndex(0);
      animateToLocation(sortedLocations[0].id);
    }
  };
  
  const getMarkerColor = (type?: string) => {
    switch(type) {
      case 'Legendary':
        return theme.colors.accent.warning;
      case 'Rerun':
        return theme.colors.purple.secondary; // Use a different color since info doesn't exist
      default:
        return theme.colors.silver.primary;
    }
  };
  
  const getMarkerSize = (type?: string) => {
    return type === 'Legendary' ? 40 : 30;
  };
  
  // Calculate region to fit all markers
  const getInitialRegion = () => {
    if (!sortedLocations.length) return null;
    
    let minLat = sortedLocations[0].latitude;
    let maxLat = sortedLocations[0].latitude;
    let minLng = sortedLocations[0].longitude;
    let maxLng = sortedLocations[0].longitude;
    
    sortedLocations.forEach(marker => {
      minLat = Math.min(minLat, marker.latitude);
      maxLat = Math.max(maxLat, marker.latitude);
      minLng = Math.min(minLng, marker.longitude);
      maxLng = Math.max(maxLng, marker.longitude);
    });
    
    const padding = 1.5; // Adding padding to the calculated region
    const latDelta = (maxLat - minLat) * padding || 0.05;
    const lngDelta = (maxLng - minLng) * padding || 0.05;
    
    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLng + maxLng) / 2,
      latitudeDelta: latDelta > 0 ? latDelta : 0.05,
      longitudeDelta: lngDelta > 0 ? lngDelta : 0.05,
    };
  };
  
  if (isLoading) {
    return (
      <View style={styles.container}>
        {/* Map skeleton */}
        <Skeleton width="100%" height={height * 0.65} borderRadius={0} />
        
        {/* Timeline skeleton */}
        <View style={{ padding: 16, gap: 12 }}>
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
    );
  }
  
  if (sortedLocations.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <MapPin size={64} color={theme.colors.text.tertiary} />
        <Text style={[styles.emptyTitle, { color: theme.colors.text.primary }]}>
          No journey points found
        </Text>
        <Text style={[styles.emptyText, { color: theme.colors.text.secondary }]}>
          Start adding location check-ins to build your lore trail!
        </Text>
      </View>
    );
  }
  
  const initialRegion = getInitialRegion();
  
  return (
    <View style={styles.container}>
      {/* Map View */}
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          initialRegion={initialRegion || undefined}
        >
          {/* Path lines connecting locations for each quest */}
          {Object.keys(locationsByQuest).map(questId => {
            const questLocations = locationsByQuest[questId];
            // Only create lines if there are multiple points
            if (questLocations.length >= 2) {
              return (
                <Polyline
                  key={`polyline-${questId}`}
                  coordinates={questLocations.map(loc => ({
                    latitude: loc.latitude,
                    longitude: loc.longitude
                  }))}
                  strokeColor={theme.colors.silver.primary}
                  strokeWidth={3}
                  lineDashPattern={[1, 2]}
                />
              );
            }
            return null;
          })}
          
          {/* Location markers with quest tiles */}
          {Object.keys(locationsByQuest).map(questId => {
            const questLocations = locationsByQuest[questId];
            const quest = questLocations[0]?.quest;
            const questTitle = quest?.title || 'Unknown Quest';
            const questImageUrl = quest?.image_url || 'https://arcapp.io/default-quest-image.png';
            const questLocation = quest?.location || 'Location Unknown';
            const questType = quest?.type || 'Safe';
            
            return questLocations.map((location, index) => (
              <Marker
                key={location.id}
                coordinate={{
                  latitude: location.latitude,
                  longitude: location.longitude
                }}
                title={location.title}
                description={location.description || format(new Date(location.created_at), 'MMM d, yyyy')}
                pinColor={getMarkerColor(location.type)}
                onPress={() => animateToLocation(location.id)}
                tracksViewChanges={false}
              >
                <View>
                  {/* Show quest tile for first location in each quest or selected location */}
                  {(index === 0 || selectedLocation === location.id) && (
                    <View style={[
                      styles.questTileContainer,
                      { backgroundColor: theme.colors.background.secondary }
                    ]}>
                      <View style={styles.questImageContainer}>
                        <Image 
                          source={{ uri: questImageUrl }}
                          style={styles.questTileImage}
                        />
                      </View>
                      <View style={styles.questTileContent}>
                        <Text style={[
                          styles.questTileTitle,
                          { 
                            fontWeight: 'bold', 
                            color: theme.colors.text.primary 
                          }
                        ]} numberOfLines={1}>
                          {questTitle}
                        </Text>
                        
                        <View style={styles.questInfoRow}>
                          <View style={styles.questInfoItem}>
                            <Map size={10} color={theme.colors.text.tertiary} />
                            <Text style={[
                              styles.questInfoText,
                              { color: theme.colors.text.tertiary }
                            ]} numberOfLines={1}>
                              {questLocation}
                            </Text>
                          </View>
                        </View>
                      </View>
                      
                      <View style={[styles.questTypeChip, {
                        backgroundColor: theme.colors.card[(questType.toLowerCase() || 'safe') as 'safe' | 'spicy' | 'wtf']
                      }]}>
                        <Text style={[
                          styles.questTypeText,
                          { color: theme.colors.silver.primary }
                        ]}>
                          {questType}
                        </Text>
                      </View>
                    </View>
                  )}
                  
                  <View style={[
                    styles.customMarker, 
                    { 
                      width: getMarkerSize(location.type), 
                      height: getMarkerSize(location.type),
                      backgroundColor: selectedLocation === location.id 
                        ? theme.colors.silver.light 
                        : theme.colors.background.primary,
                      borderColor: getMarkerColor(location.type),
                    }
                  ]}>
                    <MapPin 
                      size={selectedLocation === location.id ? 20 : 16} 
                      color={getMarkerColor(location.type)} 
                    />
                  </View>
                </View>
              </Marker>
            ));
          })}
        </MapView>
        
        {/* Playback controls */}
        <TouchableOpacity 
          style={[styles.playButton, { backgroundColor: theme.colors.silver.primary }]}
          onPress={togglePlayback}
        >
          {isPlaying ? (
            <Pause size={24} color={theme.colors.text.primary} />
          ) : (
            <Play size={24} color={theme.colors.text.primary} />
          )}
        </TouchableOpacity>
      </View>
      
      {/* Timeline scroll */}
      <View style={[styles.timelineContainer, { backgroundColor: theme.colors.background.secondary }]}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.timelineContent}
        >
          {/* Group timeline items by quest */}
          {Object.keys(locationsByQuest).map(questId => {
            const questLocations = locationsByQuest[questId];
            
            return questLocations.map((location, index) => (
              <TouchableOpacity
                key={location.id}
                style={[
                  styles.timelineItem, 
                  selectedLocation === location.id && styles.timelineItemSelected,
                  { borderColor: selectedLocation === location.id ? theme.colors.silver.primary : 'transparent' }
                ]}
                onPress={() => animateToLocation(location.id)}
              >
                <Text style={[
                  styles.timelineDate, 
                  { 
                    color: selectedLocation === location.id 
                      ? theme.colors.silver.primary 
                      : theme.colors.text.secondary 
                  }
                ]}>
                  {format(new Date(location.created_at), 'MMM yyyy')}
                </Text>
                
                <View style={styles.timelineIconContainer}>
                  {location.type === 'Legendary' ? (
                    <Award 
                      size={20} 
                      color={selectedLocation === location.id 
                        ? theme.colors.accent.warning 
                        : theme.colors.text.tertiary} 
                    />
                  ) : (
                    <MapPin 
                      size={20} 
                      color={selectedLocation === location.id 
                        ? theme.colors.silver.primary 
                        : theme.colors.text.tertiary} 
                    />
                  )}
                </View>
                
                <View style={[
                  styles.timelineTypeIndicator, 
                  { 
                    backgroundColor: selectedLocation === location.id 
                      ? getMarkerColor(location.type) 
                      : theme.colors.background.tertiary
                  }
                ]}>
                  <Text style={[
                    styles.timelineTypeText, 
                    { 
                      color: selectedLocation === location.id 
                        ? theme.colors.text.primary 
                        : theme.colors.text.secondary
                    }
                  ]}>
                    {location.type || 'Personal'}
                  </Text>
                </View>
                
                {/* Add small title */}
                <Text 
                  style={[
                    styles.timelineTitle, 
                    { color: theme.colors.text.secondary }
                  ]}
                  numberOfLines={2}
                >
                  {location.title}
                </Text>
                
                {/* Add quest indicator for first item in quest or if selected */}
                {(index === 0 || selectedLocation === location.id) && location.quest?.title && (
                  <Text 
                    style={[
                      styles.questIndicator,
                      { color: theme.colors.silver.primary }
                    ]}
                    numberOfLines={1}
                  >
                    {location.quest.title}
                  </Text>
                )}
              </TouchableOpacity>
            ));
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  questTileContainer: {
    position: 'absolute',
    bottom: 45,
    left: -75,
    width: 180,
    borderRadius: 6,
    overflow: 'hidden',
  },
  questImageContainer: {
    width: '100%',
    height: 60,
    overflow: 'hidden',
  },
  questTileImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  questTileContent: {
    padding: 8,
  },
  questTileTitle: {
    fontSize: 12,
    marginBottom: 4,
  },
  questInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  questInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  questInfoText: {
    fontSize: 9,
    marginLeft: 3,
  },
  questTypeChip: {
    position: 'absolute',
    top: 4,
    right: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  questTypeText: {
    fontSize: 8,
    fontWeight: 'bold',
  },
  questIndicator: {
    fontSize: 9,
    fontWeight: 'bold',
    marginTop: 5,
    textAlign: 'center',
  },
  timelineTitle: {
    fontSize: 10,
    marginTop: 4,
    marginBottom: 2,
    textAlign: 'center',
    paddingHorizontal: 4,
  },
  mapContainer: {
    height: height * 0.65,
    width: '100%',
    position: 'relative',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  playButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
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
  },
  customMarker: {
    borderRadius: 8,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineContainer: {
    flex: 1,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  timelineContent: {
    paddingVertical: 15,
    paddingHorizontal: 10,
  },
  timelineItem: {
    width: width * 0.25,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 10,
    borderWidth: 2,
    marginHorizontal: 5,
  },
  timelineItemSelected: {
    backgroundColor: 'rgba(128, 90, 213, 0.1)',
  },
  timelineDate: {
    fontSize: 12,
    marginBottom: 6,
  },
  timelineIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  timelineTypeIndicator: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  timelineTypeText: {
    fontSize: 10,
  },
});
