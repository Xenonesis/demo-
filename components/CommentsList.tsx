import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { CommentItem } from './CommentItem';
import { SkeletonList, SkeletonCommentItem } from './Skeleton';

interface Comment {
  id: string;
  lore_log_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  user_full_name: string;
  user_avatar_url: string;
}

interface CommentsListProps {
  comments: Comment[];
  isLoading: boolean;
  error: Error | null;
  currentUserId: string | null;
  onDeleteComment?: (commentId: string) => void;
}

export const CommentsList = ({
  comments,
  isLoading,
  error,
  currentUserId,
  onDeleteComment,
}: CommentsListProps) => {
  if (isLoading) {
    return (
      <View style={styles.list}>
        <SkeletonList count={3} ItemSkeleton={SkeletonCommentItem} />
      </View>
    );
  }
  
  if (error) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.errorText}>
          Failed to load comments. Please try again.
        </Text>
      </View>
    );
  }
  
  if (comments.length === 0) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.emptyText}>
          No comments yet. Be the first to comment!
        </Text>
      </View>
    );
  }
  
  return (
    <FlatList
      data={comments}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <CommentItem
          comment={item}
          currentUserId={currentUserId}
          onDelete={onDeleteComment}
        />
      )}
      style={styles.list}
      contentContainerStyle={styles.listContent}
    />
  );
};

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
  },
  centeredContainer: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    color: '#E53935',
    textAlign: 'center',
    fontSize: 14,
  },
  emptyText: {
    color: '#757575',
    textAlign: 'center',
    fontSize: 14,
    fontStyle: 'italic',
  },
});
