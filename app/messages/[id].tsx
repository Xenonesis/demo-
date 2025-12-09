import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import { Send } from 'lucide-react-native';
import { Skeleton } from '@/components/Skeleton';

export default function MessagesScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  // Fetch recipient profile
  const { data: recipient, isLoading: profileLoading } = useQuery({
    queryKey: ['message-recipient', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Mock messages for demo
  const mockMessages = [
    {
      id: '1',
      sender_id: user?.id,
      recipient_id: id,
      content: 'Hey, I loved your latest quest!',
      created_at: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: '2',
      sender_id: id,
      recipient_id: user?.id,
      content: 'Thanks! I had a great time doing it. Any plans to try something similar?',
      created_at: new Date(Date.now() - 3000000).toISOString(),
    },
    {
      id: '3',
      sender_id: user?.id,
      recipient_id: id,
      content: 'Definitely! I was thinking of doing something in the mountains next month.',
      created_at: new Date(Date.now() - 2400000).toISOString(),
    },
    {
      id: '4',
      sender_id: id,
      recipient_id: user?.id,
      content: 'That sounds amazing! I did a mountain trek last year. I can share some tips if you want.',
      created_at: new Date(Date.now() - 1800000).toISOString(),
    },
  ];

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    
    setSending(true);
    try {
      // In a real app, this would send the message to the database
      // For now, we'll just simulate a delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Clear the input
      setMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (profileLoading || !recipient) {
    return (
      <SafeAreaWrapper>
        <Header showBackButton title="Messages" />
        <View style={[styles.container, { padding: 16 }]}>
          {/* User profile skeleton */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: theme.colors.background.tertiary }}>
            <Skeleton width={48} height={48} borderRadius={24} style={{ marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Skeleton width="60%" height={20} style={{ marginBottom: 8 }} />
              <Skeleton width="40%" height={14} />
            </View>
          </View>
          
          {/* Message bubbles skeleton */}
          <View style={{ flex: 1, gap: 16 }}>
            {/* Received message */}
            <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
              <Skeleton width={32} height={32} borderRadius={16} style={{ marginRight: 8 }} />
              <Skeleton width="70%" height={60} borderRadius={16} />
            </View>
            
            {/* Sent message */}
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'flex-end' }}>
              <Skeleton width="65%" height={50} borderRadius={16} />
            </View>
            
            {/* Received message */}
            <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
              <Skeleton width={32} height={32} borderRadius={16} style={{ marginRight: 8 }} />
              <Skeleton width="75%" height={70} borderRadius={16} />
            </View>
            
            {/* Sent message */}
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'flex-end' }}>
              <Skeleton width="60%" height={45} borderRadius={16} />
            </View>
          </View>
        </View>
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper>
      <Header 
        showBackButton 
        title={recipient.full_name || recipient.username} 
      />
      
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView 
          style={styles.container}
          contentContainerStyle={styles.messagesContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.dateHeader}>
            <Text 
              style={[
                styles.dateText,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.tertiary 
                }
              ]}
            >
              Today
            </Text>
          </View>
          
          {mockMessages.map((msg) => {
            const isOwnMessage = msg.sender_id === user?.id;
            
            return (
              <View 
                key={msg.id}
                style={[
                  styles.messageWrapper,
                  isOwnMessage ? styles.ownMessageWrapper : styles.otherMessageWrapper
                ]}
              >
                {!isOwnMessage && (
                  <Image 
                    source={{ uri: recipient.avatar_url || 'https://www.gravatar.com/avatar?d=mp' }}
                    style={styles.avatar}
                  />
                )}
                
                <View 
                  style={[
                    styles.messageBubble,
                    isOwnMessage ? 
                      { backgroundColor: theme.colors.silver.primary } : 
                      { backgroundColor: theme.colors.background.secondary }
                  ]}
                >
                  <Text 
                    style={[
                      styles.messageText,
                      { 
                        fontFamily: theme.fontFamily.regular,
                        color: isOwnMessage ? theme.colors.text.primary : theme.colors.text.primary
                      }
                    ]}
                  >
                    {msg.content}
                  </Text>
                  <Text 
                    style={[
                      styles.messageTime,
                      { 
                        fontFamily: theme.fontFamily.regular,
                        color: isOwnMessage ? 'rgba(255, 255, 255, 0.7)' : theme.colors.text.tertiary
                      }
                    ]}
                  >
                    {formatTime(msg.created_at)}
                  </Text>
                </View>
                
                {isOwnMessage && (
                  <View style={styles.avatarPlaceholder} />
                )}
              </View>
            );
          })}
          
          <View style={styles.typingIndicator}>
            <Text 
              style={[
                styles.typingText,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.tertiary 
                }
              ]}
            >
              {recipient.full_name || recipient.username} is typing...
            </Text>
          </View>
        </ScrollView>
        
        <View 
          style={[
            styles.inputContainer,
            { backgroundColor: theme.colors.background.secondary }
          ]}
        >
          <TextInput
            style={[
              styles.input,
              { 
                fontFamily: theme.fontFamily.regular,
                color: theme.colors.text.primary,
                backgroundColor: theme.colors.background.tertiary
              }
            ]}
            placeholder="Type a message..."
            placeholderTextColor={theme.colors.text.tertiary}
            value={message}
            onChangeText={setMessage}
            multiline
          />
          
          <TouchableOpacity
            style={[
              styles.sendButton,
              { backgroundColor: theme.colors.silver.primary },
              !message.trim() && { opacity: 0.5 }
            ]}
            onPress={handleSendMessage}
            disabled={!message.trim() || sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color={theme.colors.text.primary} />
            ) : (
              <Send size={20} color={theme.colors.text.primary} />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
  },
  messagesContainer: {
    padding: 16,
    paddingTop: 8,
  },
  dateHeader: {
    alignItems: 'center',
    marginVertical: 16,
  },
  dateText: {
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
  },
  messageWrapper: {
    flexDirection: 'row',
    marginBottom: 16,
    maxWidth: '80%',
  },
  ownMessageWrapper: {
    alignSelf: 'flex-end',
  },
  otherMessageWrapper: {
    alignSelf: 'flex-start',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 8,
    marginRight: 8,
  },
  avatarPlaceholder: {
    width: 32,
    marginLeft: 8,
  },
  messageBubble: {
    padding: 12,
    borderRadius: 8,
    maxWidth: '100%',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  messageTime: {
    fontSize: 10,
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  typingIndicator: {
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  typingText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  input: {
    flex: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 16,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
});