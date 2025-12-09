import { supabase } from '../lib/supabase';

/**
 * Service to handle interactions with quests (likes)
 */
export const questInteractionService = {
  /**
   * Get like count for a quest
   */
  getLikeCount: async (questId: string) => {
    const { count, error } = await supabase
      .from('quest_likes')
      .select('*', { count: 'exact', head: true })
      .eq('quest_id', questId);
      
    if (error) throw error;
    return count || 0;
  },

  /**
   * Get all likes for a quest
   */
  getLikes: async (questId: string) => {
    const { data, error, count } = await supabase
      .from('quest_likes')
      .select('*', { count: 'exact' })
      .eq('quest_id', questId);
      
    if (error) throw error;
    return { likes: data || [], count: count || 0 };
  },

  /**
   * Check if current user has liked a quest
   */
  checkUserLike: async (questId: string, userId: string) => {
    if (!userId) return { isLiked: false };
    
    const { data, error } = await supabase
      .from('quest_likes')
      .select('id')
      .eq('quest_id', questId)
      .eq('user_id', userId)
      .maybeSingle();
    
    return { 
      isLiked: !!data,
      error
    };
  },

  /**
   * Toggle like status for a quest
   */
  toggleLike: async (questId: string, userId: string) => {
    const { isLiked } = await questInteractionService.checkUserLike(questId, userId);
    
    if (isLiked) {
      // Unlike
      const { error } = await supabase
        .from('quest_likes')
        .delete()
        .eq('quest_id', questId)
        .eq('user_id', userId);
      
      if (error) throw error;
      return { liked: false };
    } else {
      // Like
      const { error } = await supabase
        .from('quest_likes')
        .insert({ 
          quest_id: questId, 
          user_id: userId 
        });
      
      if (error) throw error;
      return { liked: true };
    }
  },

  /**
   * Get like counts for multiple quests at once
   */
  getLikeCountsBatch: async (questIds: string[]) => {
    if (questIds.length === 0) return new Map<string, number>();
    
    const { data, error } = await supabase
      .from('quest_likes')
      .select('quest_id')
      .in('quest_id', questIds);
      
    if (error) throw error;
    
    const countMap = new Map<string, number>();
    data?.forEach((like: { quest_id: string }) => {
      countMap.set(like.quest_id, (countMap.get(like.quest_id) || 0) + 1);
    });
    
    return countMap;
  },

  /**
   * Get user's liked quests from a list
   */
  getUserLikesBatch: async (questIds: string[], userId: string) => {
    if (!userId || questIds.length === 0) return new Set<string>();
    
    const { data, error } = await supabase
      .from('quest_likes')
      .select('quest_id')
      .in('quest_id', questIds)
      .eq('user_id', userId);
      
    if (error) throw error;
    
    return new Set(data?.map((like: { quest_id: string }) => like.quest_id) || []);
  }
};
