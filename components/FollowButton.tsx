import React from 'react';
import { StyleSheet } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import Button from './Button';

interface FollowButtonProps {
  userId: string;
  style?: any;
}

export default function FollowButton({ userId, style }: FollowButtonProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = React.useState(false);

  const { data: isFollowing } = useQuery({
    queryKey: ['following', user?.id, userId],
    queryFn: async () => {
      const { data } = await supabase
        .from('user_follows')
        .select()
        .eq('follower_id', user?.id)
        .eq('following_id', userId)
        .maybeSingle();
      
      return !!data;
    },
    enabled: !!user?.id && !!userId && user.id !== userId,
  });

  const toggleFollow = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      if (isFollowing) {
        await supabase
          .from('user_follows')
          .delete()
          .eq('follower_id', user.id)
          .eq('following_id', userId);
      } else {
        await supabase
          .from('user_follows')
          .insert({
            follower_id: user.id,
            following_id: userId,
          });
      }

      // Invalidate relevant queries
      await queryClient.invalidateQueries({ queryKey: ['following'] });
      await queryClient.invalidateQueries({ queryKey: ['feed-quests'] });
    } catch (error) {
      console.error('Error toggling follow:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.id === userId) return null;

  return (
    <Button
      title={isFollowing ? "Following" : "Follow"}
      size="small"
      onPress={toggleFollow}
      variant={isFollowing ? "outline" : "primary"}
      loading={loading}
      style={[styles.button, style]}
    />
  );
}

const styles = StyleSheet.create({
  button: {
    height: 32,
    minWidth: 80,
    paddingHorizontal: 8,
  },
  buttonText: {
    fontSize: 10,
  }
});