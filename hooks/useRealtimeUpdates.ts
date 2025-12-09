// hooks/useRealtimeUpdates.ts
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { RealtimeChannel } from '@supabase/supabase-js';

/**
 * Hook to subscribe to real-time updates for likes and comments
 */
export function useRealtimeLikesComments(enabled: boolean = true) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) return;

    let likesChannel: RealtimeChannel;
    let commentsChannel: RealtimeChannel;

    // Subscribe to likes
    likesChannel = supabase
      .channel('lore_log_likes_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'lore_log_likes',
        },
        (payload) => {
          console.log('Like change detected:', payload);
          
          // Invalidate relevant queries
          queryClient.invalidateQueries({ queryKey: ['home-feed'] });
          queryClient.invalidateQueries({ queryKey: ['feed'] });
          queryClient.invalidateQueries({ queryKey: ['lore-logs'] });
        }
      )
      .subscribe();

    // Subscribe to comments
    commentsChannel = supabase
      .channel('lore_log_comments_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'lore_log_comments',
        },
        (payload) => {
          console.log('Comment change detected:', payload);
          
          // Invalidate relevant queries
          queryClient.invalidateQueries({ queryKey: ['home-feed'] });
          queryClient.invalidateQueries({ queryKey: ['feed'] });
          queryClient.invalidateQueries({ queryKey: ['lore-logs'] });
          queryClient.invalidateQueries({ queryKey: ['loreLogComments'] });
        }
      )
      .subscribe();

    // Cleanup on unmount
    return () => {
      supabase.removeChannel(likesChannel);
      supabase.removeChannel(commentsChannel);
    };
  }, [enabled, queryClient]);
}

/**
 * Hook to subscribe to real-time notifications
 */
export function useRealtimeNotifications(userId: string | undefined, enabled: boolean = true) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled || !userId) return;

    const channel = supabase
      .channel(`notifications_${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          console.log('New notification:', payload);
          
          // Invalidate notifications query
          queryClient.invalidateQueries({ queryKey: ['notifications', userId] });
          queryClient.invalidateQueries({ queryKey: ['unread-count', userId] });
          
          // You can also show a toast notification here
          // showNotificationToast(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, enabled, queryClient]);
}

/**
 * Hook to subscribe to real-time follower updates
 */
export function useRealtimeFollowers(userId: string | undefined, enabled: boolean = true) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled || !userId) return;

    const channel = supabase
      .channel(`follows_${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'follows',
          filter: `following_id=eq.${userId}`,
        },
        (payload) => {
          console.log('Follower change detected:', payload);
          
          // Invalidate follower stats
          queryClient.invalidateQueries({ queryKey: ['userStats', userId] });
          queryClient.invalidateQueries({ queryKey: ['followers', userId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, enabled, queryClient]);
}
