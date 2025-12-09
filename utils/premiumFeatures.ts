/**
 * Define premium features that require Arc+ subscription
 * This centralized definition helps maintain consistent access control
 * across the app
 */

/**
 * Enum of feature names that require Arc+ subscription
 * Used for consistent feature identification throughout the app
 */
export enum PremiumFeature {
  // Creator monetization features
  TIPPING = 'tipping',
  PRODUCT_SELLING = 'product_selling',
  SUBSCRIPTIONS = 'subscriptions',
  
  // Content creation features
  UNLIMITED_QUESTS = 'unlimited_quests',
  AI_QUEST_GENERATOR = 'ai_quest_generator',
  
  // Social engagement features
  COMMENTING = 'commenting',
  
  // Analytics
  PROFILE_ANALYTICS = 'profile_analytics'
}

/**
 * Feature definitions with display names and descriptions
 * Used for UI elements and upgrade prompts
 */
export const premiumFeatureDetails: Record<PremiumFeature, { 
  name: string; 
  description: string;
  upsellMessage: string;
}> = {
  [PremiumFeature.TIPPING]: {
    name: 'Tipping',
    description: 'Allow others to support your work through one-time tips',
    upsellMessage: 'Upgrade to Arc+ to receive tips from your audience'
  },
  [PremiumFeature.PRODUCT_SELLING]: {
    name: 'Digital Products',
    description: 'Create and sell digital products to your audience',
    upsellMessage: 'Upgrade to Arc+ to sell your digital creations'
  },
  [PremiumFeature.SUBSCRIPTIONS]: {
    name: 'Subscriptions',
    description: 'Offer exclusive content to subscribers for monthly fees',
    upsellMessage: 'Upgrade to Arc+ to enable subscriptions for your content'
  },
  [PremiumFeature.UNLIMITED_QUESTS]: {
    name: 'Unlimited Quests',
    description: 'Create and manage unlimited quests simultaneously',
    upsellMessage: 'Upgrade to Arc+ to create unlimited quests'
  },
  [PremiumFeature.AI_QUEST_GENERATOR]: {
    name: 'AI Quest Generator',
    description: 'Create quests automatically with AI assistance',
    upsellMessage: 'Upgrade to Arc+ to access the AI quest generator'
  },
  [PremiumFeature.COMMENTING]: {
    name: 'Commenting',
    description: 'Comment on public lore logs across the platform',
    upsellMessage: 'Upgrade to Arc+ to join the conversation with comments'
  },
  [PremiumFeature.PROFILE_ANALYTICS]: {
    name: 'Analytics',
    description: 'Access detailed analytics about your content performance',
    upsellMessage: 'Upgrade to Arc+ to unlock profile analytics'
  }
};

/**
 * Helper function that returns all Arc+ premium features
 * for displaying in marketing materials and upgrade screens
 */
export const getAllPremiumFeatures = (): Array<{
  id: PremiumFeature;
  name: string;
  description: string;
}> => {
  return Object.entries(premiumFeatureDetails).map(([id, details]) => ({
    id: id as PremiumFeature,
    name: details.name,
    description: details.description
  }));
};

/**
 * Special check for subscriber-only content access
 * This is separate from Arc+ features as it depends on subscription to specific creators
 * 
 * @param userId The user ID trying to access content
 * @param creatorId The creator ID who owns the content
 * @param requiresSubscription Whether the content requires subscription
 */
export const canAccessSubscriberContent = async (
  userId: string | null, 
  creatorId: string,
  requiresSubscription: boolean
): Promise<boolean> => {
  // If content doesn't require subscription, anyone can access
  if (!requiresSubscription) return true;
  
  // If no user logged in, can't access subscriber content
  if (!userId) return false;
  
  // If user is the creator, they can access their own content
  if (userId === creatorId) return true;
  
  // Otherwise, check if user is subscribed to the creator
  // This would need to query the subscriptions table
  const { data } = await supabase
    .from('subscriptions')
    .select('id')
    .eq('subscriber_id', userId)
    .eq('creator_id', creatorId)
    .eq('status', 'active')
    .single();
  
  return !!data;
};

// Add missing import
import { supabase } from '@/lib/supabase';
