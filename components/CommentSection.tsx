// components/CommentSection.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { CommentList } from './CommentList';
import { CommentInput } from './CommentInput';
import { useAuth } from '../context/AuthContext';
import { SkeletonList, SkeletonCommentItem } from './Skeleton';

interface CommentSectionProps {
  loreLogId: string;
  isPaywalled: boolean;
}

export const CommentSection = ({ loreLogId, isPaywalled }: CommentSectionProps) => {
  const { user } = useAuth();
  const [canComment, setCanComment] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const queryClient = useQueryClient();
  
  // Query to get user profile and check permissions
  const { data: userProfile } = useQuery({
    queryKey: ['userProfile', user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('subscription_tier')
        .eq('id', user.id)
        .single();
        
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
  
  // Determine if user can comment
  useEffect(() => {
    if (!user || !userProfile) {
      setCanComment(false);
      return;
    }
    
    // Is user premium?
    const isPremiumUser = userProfile.subscription_tier === 'premium';
    setIsPremium(isPremiumUser);
    
    // Both public and private logs require premium to comment
    setCanComment(isPremiumUser);
  }, [user, userProfile, isPaywalled]);
  
  // Query to get comments
  const { 
    data: comments,
    isLoading,
    error 
  } = useQuery({
    queryKey: ['loreLogComments', loreLogId],
    queryFn: async () => {
      const { data, error } = await supabase
        .rpc('get_lore_log_comments', { 
          p_lore_log_id: loreLogId,
          p_requesting_user_id: user?.id || '00000000-0000-0000-0000-000000000000' // Fallback UUID for non-authenticated
        });
        
      if (error) throw error;
      return data || [];
    }
  });
  
  // Add comment mutation
  const addComment = useMutation({
    mutationFn: async (content: string) => {
      const { error } = await supabase
        .from('lore_log_comments')
        .insert({ 
          lore_log_id: loreLogId, 
          user_id: user!.id,
          content
        });
        
      if (error) throw error;
    },
    onSuccess: () => {
      // Invalidate and refetch comments
      queryClient.invalidateQueries({
        queryKey: ['loreLogComments', loreLogId]
      });
      queryClient.invalidateQueries({
        queryKey: ['loreLogCommentCount', loreLogId]
      });
    }
  });
  
  // Handle submit comment
  const handleSubmitComment = (content: string) => {
    if (!canComment || !content.trim()) return;
    addComment.mutate(content);
  };
  
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Comments</Text>
      
      {isLoading ? (
        <SkeletonList count={3} ItemSkeleton={SkeletonCommentItem} />
      ) : (
        <CommentList 
          comments={comments || []}
          isLoading={isLoading}
          error={error}
        />
      )}
      
      {!user && (
        <View style={styles.messageContainer}>
          <Text style={styles.message}>Sign in to engage with this content</Text>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {user && !canComment && (
        <View style={styles.messageContainer}>
          <Text style={styles.message}>Upgrade to Arc+ to comment on lore logs</Text>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>Upgrade</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {canComment && (
        <CommentInput 
          onSubmit={handleSubmitComment}
          isLoading={addComment.isPending}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    marginVertical: 8,
  },
  header: {
    fontSize: 16,
    fontWeight: 'bold',
    padding: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#eee',
  },
  messageContainer: {
    padding: 16,
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#eee',
  },
  message: {
    textAlign: 'center',
    marginBottom: 8,
    color: '#555',
  },
  button: {
    backgroundColor: '#C0C0C0',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  }
});