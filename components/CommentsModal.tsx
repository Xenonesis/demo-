// components/CommentsModal.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
} from 'react-native';
import { X, Send } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { formatDistanceToNow } from 'date-fns';

interface CommentsModalProps {
  visible: boolean;
  onClose: () => void;
  itemId: string;
  itemType: 'lore' | 'quest';
}

interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  username: string;
  avatar_url: string;
}

export default function CommentsModal({ visible, onClose, itemId, itemType }: CommentsModalProps) {
  const theme = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [newComment, setNewComment] = useState('');

  // Fetch comments
  const { data: comments = [], isLoading, refetch } = useQuery({
    queryKey: ['comments', itemType, itemId],
    queryFn: async () => {
      if (itemType === 'lore') {
        const { data, error } = await supabase
          .rpc('get_lore_log_comments', {
            p_lore_log_id: itemId,
            p_requesting_user_id: user?.id || '00000000-0000-0000-0000-000000000000'
          });
        if (error) throw error;
        return data || [];
      }
      // For quests, we'd need a different table/function
      return [];
    },
    enabled: visible && !!itemId,
  });


  // Add comment mutation
  const addCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!user?.id) throw new Error('Must be logged in');
      
      if (itemType === 'lore') {
        const { error } = await supabase
          .from('lore_log_comments')
          .insert({
            lore_log_id: itemId,
            user_id: user.id,
            content: content.trim()
          });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      setNewComment('');
      refetch();
      // Update comment count in feed
      queryClient.invalidateQueries({ queryKey: ['home-feed'] });
    },
  });

  const handleSubmit = () => {
    if (!newComment.trim() || !user) return;
    addCommentMutation.mutate(newComment);
  };

  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return 'Recently';
    }
  };

  const renderComment = ({ item }: { item: Comment }) => (
    <View style={[styles.commentItem, { borderBottomColor: theme.colors.border.primary }]}>
      <Image
        source={{ uri: item.avatar_url || 'https://via.placeholder.com/40' }}
        style={styles.avatar}
      />
      <View style={styles.commentContent}>
        <View style={styles.commentHeader}>
          <Text style={[styles.username, { color: theme.colors.text.primary, fontFamily: theme.fontFamily.bold }]}>
            {item.username || 'User'}
          </Text>
          <Text style={[styles.time, { color: theme.colors.text.muted, fontFamily: theme.fontFamily.regular }]}>
            {formatTime(item.created_at)}
          </Text>
        </View>
        <Text style={[styles.commentText, { color: theme.colors.text.secondary, fontFamily: theme.fontFamily.regular }]}>
          {item.content}
        </Text>
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />
        
        <View style={[styles.content, { backgroundColor: theme.colors.background.primary }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: theme.colors.border.primary }]}>
            <Text style={[styles.title, { color: theme.colors.text.primary, fontFamily: theme.fontFamily.titleBold }]}>
              Comments
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          {/* Comments List */}
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.colors.silver.primary} />
            </View>
          ) : comments.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, { color: theme.colors.text.muted, fontFamily: theme.fontFamily.regular }]}>
                No comments yet. Be the first to comment!
              </Text>
            </View>
          ) : (
            <FlatList
              data={comments}
              renderItem={renderComment}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          )}

          {/* Input */}
          {user ? (
            <View style={[styles.inputContainer, { borderTopColor: theme.colors.border.primary, backgroundColor: theme.colors.background.secondary }]}>
              <TextInput
                style={[styles.input, { 
                  color: theme.colors.text.primary, 
                  backgroundColor: theme.colors.background.tertiary,
                  fontFamily: theme.fontFamily.regular 
                }]}
                placeholder="Add a comment..."
                placeholderTextColor={theme.colors.text.muted}
                value={newComment}
                onChangeText={setNewComment}
                multiline
                maxLength={500}
              />
              <TouchableOpacity
                style={[styles.sendBtn, { 
                  backgroundColor: newComment.trim() ? theme.colors.silver.primary : theme.colors.background.tertiary 
                }]}
                onPress={handleSubmit}
                disabled={!newComment.trim() || addCommentMutation.isPending}
              >
                {addCommentMutation.isPending ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Send size={20} color={newComment.trim() ? '#fff' : theme.colors.text.muted} />
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View style={[styles.loginPrompt, { backgroundColor: theme.colors.background.secondary }]}>
              <Text style={[styles.loginText, { color: theme.colors.text.secondary, fontFamily: theme.fontFamily.regular }]}>
                Sign in to comment
              </Text>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  content: {
    maxHeight: '80%',
    minHeight: '50%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
  },
  closeBtn: {
    position: 'absolute',
    right: 16,
    padding: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
  listContent: {
    paddingVertical: 8,
  },
  commentItem: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  username: {
    fontSize: 14,
    marginRight: 8,
  },
  time: {
    fontSize: 12,
  },
  commentText: {
    fontSize: 14,
    lineHeight: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    maxHeight: 100,
    fontSize: 14,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginPrompt: {
    padding: 16,
    alignItems: 'center',
  },
  loginText: {
    fontSize: 14,
  },
});
