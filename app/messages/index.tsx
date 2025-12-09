import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Image 
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import { MessageSquare, Search } from 'lucide-react-native';

export default function MessagesListScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { user } = useAuth();

  // Mock conversation data
  const conversations = [
    {
      id: '1',
      user: {
        id: '8ebc1d7d-a1e3-465a-a85e-4b7f733cb300',
        name: 'Alex Johnson',
        avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg',
      },
      lastMessage: 'That sounds like an amazing quest idea!',
      timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5 minutes ago
      unread: 2,
    },
    {
      id: '2',
      user: {
        id: '19673595-c815-4131-abb1-a08d6645272a',
        name: 'Sarah Williams',
        avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
      },
      lastMessage: 'I just completed the mountain trek you recommended',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
      unread: 0,
    },
    {
      id: '3',
      user: {
        id: '3',
        name: 'Mike Chen',
        avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg',
      },
      lastMessage: 'Do you have any tips for urban exploration quests?',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
      unread: 0,
    },
    {
      id: '4',
      user: {
        id: '4',
        name: 'Emma Davis',
        avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg',
      },
      lastMessage: 'Thanks for the quest recommendation!',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
      unread: 0,
    },
  ];

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) {
      return `${diffMins}m`;
    } else if (diffHours < 24) {
      return `${diffHours}h`;
    } else if (diffDays < 7) {
      return `${diffDays}d`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const navigateToConversation = (userId: string) => {
    router.push(`/messages/${userId}`);
  };

  return (
    <SafeAreaWrapper>
      <Header 
        title="Messages" 
        showBackButton
        rightComponent={
          <TouchableOpacity style={styles.searchButton}>
            <Search size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
        }
      />
      
      {conversations.length > 0 ? (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.conversationItem,
                { backgroundColor: theme.colors.background.primary }
              ]}
              onPress={() => navigateToConversation(item.user.id)}
            >
              <Image 
                source={{ uri: item.user.avatar }} 
                style={styles.avatar}
              />
              
              <View style={styles.conversationContent}>
                <View style={styles.conversationHeader}>
                  <Text 
                    style={[
                      styles.userName,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.text.primary 
                      }
                    ]}
                  >
                    {item.user.name}
                  </Text>
                  <Text 
                    style={[
                      styles.timestamp,
                      { 
                        fontFamily: theme.fontFamily.regular,
                        color: theme.colors.text.tertiary 
                      }
                    ]}
                  >
                    {formatTimestamp(item.timestamp)}
                  </Text>
                </View>
                
                <View style={styles.messagePreview}>
                  <Text 
                    style={[
                      styles.previewText,
                      { 
                        fontFamily: theme.fontFamily.regular,
                        color: item.unread > 0 ? theme.colors.text.primary : theme.colors.text.secondary,
                        fontWeight: item.unread > 0 ? '600' : 'normal'
                      }
                    ]}
                    numberOfLines={1}
                  >
                    {item.lastMessage}
                  </Text>
                  
                  {item.unread > 0 && (
                    <View 
                      style={[
                        styles.unreadBadge,
                        { backgroundColor: theme.colors.silver.primary }
                      ]}
                    >
                      <Text 
                        style={[
                          styles.unreadCount,
                          { 
                            fontFamily: theme.fontFamily.medium,
                            color: theme.colors.text.primary 
                          }
                        ]}
                      >
                        {item.unread}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          )}
          ItemSeparatorComponent={() => (
            <View 
              style={[
                styles.separator,
                { backgroundColor: 'rgba(255, 255, 255, 0.1)' }
              ]}
            />
          )}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <MessageSquare 
            size={48} 
            color={theme.colors.text.tertiary}
            strokeWidth={1.5}
          />
          <Text 
            style={[
              styles.emptyTitle,
              { 
                fontFamily: theme.fontFamily.medium,
                color: theme.colors.text.primary 
              }
            ]}
          >
            No Messages Yet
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
            Start a conversation with quest creators or fellow adventurers
          </Text>
        </View>
      )}
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  searchButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingVertical: 8,
  },
  conversationItem: {
    flexDirection: 'row',
    padding: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 8,
    marginRight: 16,
  },
  conversationContent: {
    flex: 1,
    justifyContent: 'center',
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  userName: {
    fontSize: 16,
  },
  timestamp: {
    fontSize: 12,
  },
  messagePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewText: {
    fontSize: 14,
    flex: 1,
  },
  unreadBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  unreadCount: {
    fontSize: 12,
  },
  separator: {
    height: 1,
    marginLeft: 72,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 20,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: '80%',
  },
});