// components/LoreLogCard.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { LikeButton } from './LikeButton';
import { MessageCircle } from 'lucide-react-native'; 
import { useAuth } from '../hooks/useAuth';
import { useNavigation } from '@react-navigation/native';
import { loreLogInteractionService } from '../services/loreLogInteractions';
import { CommentSection } from './CommentSection';

interface LoreLogCardProps {
  loreLog: {
    id: string;
    content: string;
    is_paywalled: boolean;
    quest_id?: string;
    created_at: string;
    // ...other lore log properties
  };
  showComments?: boolean;
  onPressComment?: () => void;
}

export const LoreLogCard = ({ loreLog, showComments = false, onPressComment }: LoreLogCardProps) => {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [likesCount, setLikesCount] = useState(0);
  const [commentsCount, setCommentsCount] = useState(0);
  const [userLiked, setUserLiked] = useState(false);
  const [commentSectionVisible, setCommentSectionVisible] = useState(showComments);
  const queryClient = useQueryClient();
  
  // Query to get like status and counts
  const { data: likeData } = useQuery({
    queryKey: ['loreLogLikes', loreLog.id],
    queryFn: async () => {
      const { likes, count } = await loreLogInteractionService.getLikes(loreLog.id);
      const userLiked = user ? likes.some(like => like.user_id === user.id) : false;
      return { count: count || 0, userLiked };
    }
  });
  
  // Query to get comment count
  const { data: commentData } = useQuery({
    queryKey: ['loreLogCommentCount', loreLog.id],
    queryFn: async () => {
      const count = await loreLogInteractionService.getCommentCount(loreLog.id);
      return { count };
    }
  });
  
  // Like/unlike mutation
  const toggleLike = useMutation({
    mutationFn: async () => {
      if (!user) {
        // Navigate to auth/login screen
        navigation.navigate('Auth' as never);
        return;
      }
      
      return loreLogInteractionService.toggleLike(loreLog.id, user.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['loreLogLikes', loreLog.id]
      });
    }
  });
  
  // Update state when data changes
  useEffect(() => {
    if (likeData) {
      setLikesCount(likeData.count);
      setUserLiked(likeData.userLiked);
    }
    if (commentData) {
      setCommentsCount(commentData.count);
    }
  }, [likeData, commentData]);
  
  // Handle like button click
  const handleLikeClick = () => {
    toggleLike.mutate();
  };
  
  // Handle comment button click
  const handleCommentClick = () => {
    if (onPressComment) {
      onPressComment();
    } else {
      setCommentSectionVisible(!commentSectionVisible);
    }
  };
  
  return (
    <View style={styles.container}>
      {/* Existing lore log content would be here */}
      
      {/* Like and Comment buttons */}
      <View style={styles.actionBar}>
        <LikeButton 
          count={likesCount}
          isLiked={userLiked}
          onPress={handleLikeClick}
          isLoading={toggleLike.isPending}
        />
        
        <TouchableOpacity 
          style={styles.commentButton}
          onPress={handleCommentClick}
        >
          <MessageCircle size={20} color="#777" />
          <Text style={styles.actionText}>{commentsCount}</Text>
        </TouchableOpacity>
      </View>
      
      {/* Comment section (collapsible) */}
      {commentSectionVisible && (
        <CommentSection 
          loreLogId={loreLog.id} 
          isPaywalled={loreLog.is_paywalled}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1A1A1A',
    borderRadius: 8,
    overflow: 'hidden',
    marginVertical: 8,
    padding: 16,
  },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#eee',
    paddingTop: 12,
  },
  commentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    marginLeft: 16,
  },
  actionText: {
    marginLeft: 4,
    fontSize: 14,
    color: '#777',
  }
});