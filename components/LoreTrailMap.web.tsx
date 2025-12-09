import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  Dimensions,
  Animated
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { MapPin, Play, Pause, Clock, Award } from 'lucide-react-native';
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
  };
};

type LoreTrailMapProps = {
  locations: LoreLocation[];
  isLoading?: boolean;
};

export default function LoreTrailMap({ locations, isLoading = false }: LoreTrailMapProps) {
  const theme = useTheme();
  const scrollViewRef = useRef<ScrollView | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const animationValue = useRef(new Animated.Value(0)).current;
  
  // Sort locations by date
  const sortedLocations = [...locations].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
  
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
        return theme.colors.accent.info;
      default:
        return theme.colors.silver.primary;
    }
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
  
  return (
    <View style={styles.container}>
      {/* Map area - Web placeholder */}
      <View style={styles.mapContainer}>
        <View style={styles.webMapPlaceholder}>
          <MapPin size={40} color={theme.colors.silver.primary} />
          <Text style={[styles.placeholderText, { color: theme.colors.text.primary }]}>
            Maps are only available in the mobile app
          </Text>
          <Text style={[styles.placeholderSubText, { color: theme.colors.text.secondary }]}>
            Please use the mobile version to view the complete map experience
          </Text>
        </View>
        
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
          {sortedLocations.map((location, index) => (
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
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mapContainer: {
    height: height * 0.65,
    width: '100%',
    position: 'relative',
  },
  webMapPlaceholder: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  placeholderText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    textAlign: 'center',
  },
  placeholderSubText: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    maxWidth: '80%',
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
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  timelineDate: {
    fontSize: 12,
    marginBottom: 5,
  },
  timelineIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },
  timelineTypeIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  timelineTypeText: {
    fontSize: 10,
  },
});
