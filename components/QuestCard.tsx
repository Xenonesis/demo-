import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  TouchableOpacity, 
  Dimensions 
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { ChevronRight, Map, Clock, Award } from 'lucide-react-native';

// Define the Quest interface based on the actual database structure
interface Quest {
  id: string;
  title: string;
  description: string;
  location?: string;
  image_url?: string;
  timeframe?: 'A few hours' | 'A day' | 'Multiple days';
  budget?: 'Broke' | 'Cheap' | 'Mid' | 'Baller';
  distance?: 'Local' | 'National' | 'Global';
  type?: string;
  author_id?: string;
  created_at: string;
  tags?: string[];
  author?: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
  };
}

interface QuestCardProps {
  quest: Quest;
  compact?: boolean;
}

const { width } = Dimensions.get('window');

export default function QuestCard({ quest, compact = false }: QuestCardProps) {
  const theme = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const [authorData, setAuthorData] = React.useState<{ id: string; full_name: string | null; avatar_url: string | null } | null>(null);
  
  // Fetch author data if needed
  React.useEffect(() => {
    const fetchAuthorData = async () => {
      if (quest.author_id && !quest.author) {
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('id, full_name, avatar_url')
            .eq('id', quest.author_id)
            .single();
            
          if (data && !error) {
            setAuthorData(data);
          }
        } catch (error) {
          console.error('Error fetching author data:', error);
        }
      } else if (quest.author) {
        setAuthorData(quest.author);
      }
    };
    
    fetchAuthorData();
  }, [quest.author_id, quest.author]);
  
  const navigateToQuest = () => {
    router.push(`/quest/${quest.id}`);
  };
  
  const getTypeColor = () => {
    switch (quest.type) {
      case 'Safe':
        return theme.colors.accent.success;
      case 'Spicy':
        return theme.colors.accent.warning;
      case 'WTF':
        return theme.colors.accent.error;
      default:
        return theme.colors.silver.primary;
    }
  };
  
  // Compact card for the bucket list
  if (compact) {
    return (
      <TouchableOpacity 
        style={[
          styles.compactContainer,
          theme.shadows.small,
          { backgroundColor: theme.colors.background.secondary }
        ]} 
        onPress={navigateToQuest}
        activeOpacity={0.8}
      >
        <Image source={{ uri: quest.image_url }} style={styles.compactImage} />
        <View style={styles.compactContent}>
          <Text 
            style={[
              styles.compactTitle, 
              { fontFamily: theme.fontFamily.bold, color: theme.colors.text.primary }
            ]}
            numberOfLines={2}
          >
            {quest.title}
          </Text>
          <View style={styles.chipContainer}>
            <View 
              style={[
                styles.typeChip, 
                { backgroundColor: quest.type ? theme.colors.card[(quest.type.toLowerCase() || 'safe') as 'safe' | 'spicy' | 'wtf'] : theme.colors.card.safe }
              ]}
            >
              <Text 
                style={[
                  styles.typeText, 
                  { color: getTypeColor(), fontFamily: theme.fontFamily.medium }
                ]}
              >
                GPT
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }
  
  return (
    <TouchableOpacity 
      style={[
        styles.container,
        theme.shadows.card,
        { backgroundColor: theme.colors.background.secondary }
      ]} 
      onPress={navigateToQuest}
      activeOpacity={0.9}
    >
      <Image source={{ uri: quest.image_url }} style={styles.image} />
      <View style={styles.content}>
        <Text 
          style={[
            styles.title, 
            { fontFamily: theme.fontFamily.titleBold, color: theme.colors.text.primary }
          ]}
          numberOfLines={2}
        >
          {quest.title}
        </Text>
        
        <View style={styles.infoRow}>
          {quest.location && (
            <View style={styles.infoItem}>
              <Map size={14} color={theme.colors.text.tertiary} />
              <Text 
                style={[
                  styles.infoText, 
                  { fontFamily: theme.fontFamily.regular, color: theme.colors.text.tertiary }
                ]}
                numberOfLines={1}
              >
                {quest.location}
              </Text>
            </View>
          )}
          
          <View style={styles.infoItem}>
            <Clock size={14} color={theme.colors.text.tertiary} />
            <Text 
              style={[
                styles.infoText, 
                { fontFamily: theme.fontFamily.regular, color: theme.colors.text.tertiary }
              ]}
            >
              {quest.timeframe}
            </Text>
          </View>
        </View>
        
        <Text 
          style={[
            styles.description, 
            { fontFamily: theme.fontFamily.regular, color: theme.colors.text.secondary }
          ]}
          numberOfLines={2}
        >
          {quest.description}
        </Text>
        
        <View style={styles.footer}>
          <View style={styles.author}>
            {/* Display author details if we have them */}
            {(quest.author_id || authorData) && (
              <>
                <Image 
                  source={{ 
                    uri: authorData?.avatar_url || 'https://arcapp.io/default-avatar.png'
                  }} 
                  style={styles.avatar} 
                />
                <Text 
                  style={[
                    styles.authorName, 
                    { fontFamily: theme.fontFamily.medium, color: theme.colors.text.secondary }
                  ]}
                >
                  {user?.id === (authorData?.id || quest.author_id) ? 'You' : authorData?.full_name || 'Unknown Author'}
                </Text>
              </>
            )}
            {/* Fallback when we don't have author info */}
            {!quest.author_id && !authorData && (
              <Text style={[styles.authorName, { fontFamily: theme.fontFamily.medium, color: theme.colors.text.secondary }]}>
                Quest Author
              </Text>
            )}
          </View>
          
          {user?.id !== (authorData?.id || quest.author_id) && (authorData || quest.author_id) && (
            <ChevronRight size={20} color={theme.colors.text.tertiary} />
          )}
        </View>
      </View>
      
      {quest.type && (
        <View style={styles.typeContainer}>
          <View 
            style={[
              styles.typeChip, 
              { backgroundColor: theme.colors.card[(quest.type.toLowerCase()) as 'safe' | 'spicy' | 'wtf'] || theme.colors.card.safe }
            ]}
          >
            <Text 
              style={[
                styles.typeText, 
                { color: getTypeColor(), fontFamily: theme.fontFamily.medium }
              ]}
            >
              {quest.type}
            </Text>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
  },
  image: {
    width: '100%',
    height: 200,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 20,
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 46,
  },
  infoText: {
    fontSize: 14,
    marginLeft: 4,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  author: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 6,
    marginRight: 8,
  },
  authorName: {
    fontSize: 14,
  },
  typeContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  // Compact styles for bucket list
  compactContainer: {
    flexDirection: 'row',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 12,
    height: 80,
  },
  compactImage: {
    width: 90,
    height: '100%',
  },
  compactContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  compactTitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  chipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});