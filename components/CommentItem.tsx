import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { formatDistanceToNow } from 'date-fns';
import { MoreVertical, Trash } from 'lucide-react-native';
import { Menu } from './Menu';

interface Comment {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  user_full_name: string;
  user_avatar_url: string;
}

interface CommentItemProps {
  comment: Comment;
  currentUserId: string | null;
  onDelete?: (commentId: string) => void;
}

export const CommentItem = ({
  comment,
  currentUserId,
  onDelete
}: CommentItemProps) => {
  const isAuthor = currentUserId === comment.user_id;
  
  return (
    <View style={styles.container}>
      <Image
        source={{ 
          uri: comment.user_avatar_url || 'https://via.placeholder.com/40'
        }}
        style={styles.avatar}
      />
      
      <View style={styles.commentContent}>
        <View style={styles.header}>
          <Text style={styles.name}>{comment.user_full_name}</Text>
          <Text style={styles.time}>
            {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
          </Text>
        </View>
        <Text style={styles.text}>{comment.content}</Text>
      </View>
      
      {isAuthor && onDelete && (
        <Menu
          trigger={
            <TouchableOpacity style={styles.menuButton}>
              <MoreVertical size={16} color="#777" />
            </TouchableOpacity>
          }
          items={[
            {
              title: 'Delete',
              icon: <Trash size={16} color="#E53935" />,
              onPress: () => onDelete(comment.id)
            }
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#eee',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
  },
  commentContent: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  name: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  time: {
    fontSize: 12,
    color: '#999',
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
  },
  menuButton: {
    padding: 8,
    marginLeft: 4,
  }
});
