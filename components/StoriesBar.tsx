// components/StoriesBar.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Plus } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';

interface Story {
  id: string;
  user: {
    id: string;
    full_name: string;
    avatar_url: string;
  };
  hasUnseenStory: boolean;
  previewImage?: string;
}

interface StoriesBarProps {
  stories: Story[];
  onStoryPress: (storyId: string, userId: string) => void;
  onAddStory: () => void;
}

export default function StoriesBar({ stories, onStoryPress, onAddStory }: StoriesBarProps) {
  const theme = useTheme();
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Add Story Button */}
        <TouchableOpacity style={styles.storyItem} onPress={onAddStory}>
          <View style={[styles.addStoryRing, { borderColor: theme.colors.border.primary }]}>
            <Image
              source={{ 
                uri: user?.user_metadata?.avatar_url || 
                  'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg' 
              }}
              style={styles.avatar}
            />
            <View style={[styles.addButton, { backgroundColor: theme.colors.silver.primary }]}>
              <Plus size={14} color="#000" strokeWidth={3} />
            </View>
          </View>
          <Text
            style={[
              styles.username,
              {
                fontFamily: theme.fontFamily.medium,
                color: theme.colors.text.secondary,
              },
            ]}
            numberOfLines={1}
          >
            Your Story
          </Text>
        </TouchableOpacity>

        {/* Stories */}
        {stories.map((story) => (
          <TouchableOpacity
            key={story.id}
            style={styles.storyItem}
            onPress={() => onStoryPress(story.id, story.user.id)}
          >
            {story.hasUnseenStory ? (
              <LinearGradient
                colors={['#C0C0C0', '#808080', '#C0C0C0']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradientRing}
              >
                <View style={[styles.innerRing, { backgroundColor: theme.colors.background.primary }]}>
                  <Image source={{ uri: story.user.avatar_url }} style={styles.avatar} />
                </View>
              </LinearGradient>
            ) : (
              <View style={[styles.seenRing, { borderColor: theme.colors.border.secondary }]}>
                <Image source={{ uri: story.user.avatar_url }} style={styles.avatar} />
              </View>
            )}
            <Text
              style={[
                styles.username,
                {
                  fontFamily: theme.fontFamily.regular,
                  color: story.hasUnseenStory 
                    ? theme.colors.text.primary 
                    : theme.colors.text.tertiary,
                },
              ]}
              numberOfLines={1}
            >
              {story.user.full_name?.split(' ')[0] || 'User'}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 16,
  },
  storyItem: {
    alignItems: 'center',
    width: 72,
  },
  addStoryRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  addButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#0C0C0C',
  },
  gradientRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    padding: 3,
  },
  innerRing: {
    flex: 1,
    borderRadius: 31,
    padding: 2,
  },
  seenRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    padding: 2,
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
  },
  username: {
    fontSize: 11,
    marginTop: 6,
    textAlign: 'center',
  },
});
