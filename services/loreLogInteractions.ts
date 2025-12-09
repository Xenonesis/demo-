import { supabase } from '../lib/supabase';

/**
 * Service to handle interactions with lore logs (likes and comments)
 */
export const loreLogInteractionService = {
  /**
   * Get all likes for a lore log
   */
  getLikes: async (loreLogId: string) => {
    const { data, error, count } = await supabase
      .from('lore_log_likes')
      .select('*', { count: 'exact' })
      .eq('lore_log_id', loreLogId);
      
    if (error) throw error;
    return { likes: data || [], count };
  },
  
  /**
   * Check if current user has liked a lore log
   */
  checkUserLike: async (loreLogId: string, userId: string) => {
    if (!userId) return { isLiked: false };
    
    const { data, error } = await supabase
      .from('lore_log_likes')
      .select('*')
      .eq('lore_log_id', loreLogId)
      .eq('user_id', userId)
      .single();
    
    return { 
      isLiked: !!data,
      error
    };
  },
  
  /**
   * Toggle like status for a lore log
   */
  toggleLike: async (loreLogId: string, userId: string) => {
    // Check if already liked
    const { isLiked } = await loreLogInteractionService.checkUserLike(loreLogId, userId);
    
    if (isLiked) {
      // Unlike
      const { error } = await supabase
        .from('lore_log_likes')
        .delete()
        .eq('lore_log_id', loreLogId)
        .eq('user_id', userId);
      
      if (error) throw error;
      return { liked: false };
    } else {
      // Like
      const { error } = await supabase
        .from('lore_log_likes')
        .insert({ 
          lore_log_id: loreLogId, 
          user_id: userId 
        });
      
      if (error) throw error;
      return { liked: true };
    }
  },
  
  /**
   * Get comments for a lore log with access control
   */
  getComments: async (loreLogId: string, userId?: string) => {
    const { data, error } = await supabase
      .rpc('get_lore_log_comments', {
        p_lore_log_id: loreLogId,
        p_requesting_user_id: userId || '00000000-0000-0000-0000-000000000000' // Dummy UUID for non-logged in users
      });
      
    if (error) throw error;
    return data || [];
  },
  
  /**
   * Add a comment to a lore log
   */
  addComment: async (loreLogId: string, userId: string, content: string) => {
    const { data, error } = await supabase
      .from('lore_log_comments')
      .insert({
        lore_log_id: loreLogId,
        user_id: userId,
        content
      });
      
    if (error) throw error;
    return { success: true };
  },
  
  /**
   * Delete a comment (only allowed for the comment author)
   */
  deleteComment: async (commentId: string, userId: string) => {
    const { error } = await supabase
      .from('lore_log_comments')
      .delete()
      .eq('id', commentId)
      .eq('user_id', userId); // This ensures users can only delete their own comments
      
    if (error) throw error;
    return { success: true };
  },
  
  /**
   * Get comment count for a lore log
   */
  getCommentCount: async (loreLogId: string) => {
    const { count, error } = await supabase
      .from('lore_log_comments')
      .select('id', { count: 'exact', head: true })
      .eq('lore_log_id', loreLogId);
      
    if (error) throw error;
    return count || 0;
  }
};
