// services/notificationService.ts
import { supabase } from '@/lib/supabase';

export interface Notification {
  id: string;
  user_id: string;
  actor_id: string;
  type: 'like' | 'comment' | 'follow' | 'quest_clone' | 'mention';
  title: string;
  message: string;
  reference_id: string | null;
  reference_type: string | null;
  is_read: boolean;
  created_at: string;
  updated_at: string;
  actor?: {
    id: string;
    full_name: string;
    avatar_url: string;
  };
}

export const notificationService = {
  /**
   * Get all notifications for a user
   */
  getNotifications: async (userId: string, limit: number = 50) => {
    const { data, error } = await supabase
      .from('notifications')
      .select(`
        *,
        actor:profiles!actor_id(id, full_name, avatar_url)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data as Notification[];
  },

  /**
   * Get unread notification count
   */
  getUnreadCount: async (userId: string) => {
    const { data, error } = await supabase
      .rpc('get_unread_notification_count', { p_user_id: userId });

    if (error) throw error;
    return data as number;
  },

  /**
   * Mark specific notifications as read
   */
  markAsRead: async (userId: string, notificationIds: string[]) => {
    const { error } = await supabase
      .rpc('mark_notifications_read', {
        p_user_id: userId,
        p_notification_ids: notificationIds,
      });

    if (error) throw error;
    return true;
  },

  /**
   * Mark all notifications as read
   */
  markAllAsRead: async (userId: string) => {
    const { error } = await supabase
      .rpc('mark_all_notifications_read', { p_user_id: userId });

    if (error) throw error;
    return true;
  },

  /**
   * Delete a notification
   */
  deleteNotification: async (notificationId: string) => {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId);

    if (error) throw error;
    return true;
  },

  /**
   * Delete all notifications for a user
   */
  deleteAllNotifications: async (userId: string) => {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('user_id', userId);

    if (error) throw error;
    return true;
  },
};
