// components/CommentList.tsx
import React from 'react';
import { View, Text, StyleSheet, FlatList, Image } from 'react-native';
import { formatDistanceToNow } from 'date-fns';

interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_full_name: string;
  user_avatar_url: string;
}

interface CommentListProps {
  comments: Comment[];
  isLoading: boolean;
  error: any;
}

export const CommentList = ({ comments, isLoading, error }: CommentListProps) => {
  if (isLoading) {
    return (
      <View style={styles.messageContainer}>
        <Text>Loading comments...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.messageContainer}>
        <Text>Error loading comments.</Text>
      </View>
    );
  }

  if (comments.length === 0) {
    return (
      <View style={styles.messageContainer}>
        <Text>No comments yet. Be the first to comment!</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={comments}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={styles.commentItem}>
          <Image
            source={{ uri: item.user_avatar_url || 'https://placekitten.com/50/50' }}
            style={styles.avatar}
          />
          <View style={styles.commentContent}>
            <View style={styles.header}>
              <Text style={styles.userName}>{item.user_full_name}</Text>
              <Text style={styles.time}>
                {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
              </Text>
            </View>
            <Text style={styles.commentText}>{item.content}</Text>
          </View>
        </View>
      )}
      style={styles.list}
    />
  );
};

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  messageContainer: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentItem: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#eee',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 12,
  },
  commentContent: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  userName: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  time: {
    fontSize: 12,
    color: '#888',
  },
  commentText: {
    fontSize: 14,
    lineHeight: 20,
  },
});