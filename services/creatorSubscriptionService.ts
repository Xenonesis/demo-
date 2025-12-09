/**
 * Service for managing creator-specific subscriptions
 * Handles checking subscription status, listing subscriptions,
 * and managing the subscription lifecycle
 */
import { supabase } from '@/lib/supabase';

export type SubscriptionStatus = 'active' | 'canceled' | 'past_due' | 'trialing' | 'incomplete';

export interface CreatorSubscription {
  id: string;
  subscriber_id: string;
  creator_id: string;
  status: SubscriptionStatus;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreatorSubscriptionWithProfile extends CreatorSubscription {
  creator: {
    username: string;
    avatar_url: string;
  } | null;
  subscriber: {
    username: string;
    avatar_url: string;
  } | null;
}

export const creatorSubscriptionService = {
  /**
   * Check if a user is subscribed to a specific creator
   * @param subscriberId - User ID checking subscription status
   * @param creatorId - Creator ID to check subscription for
   * @returns Boolean indicating subscription status
   */
  async isSubscribedToCreator(
    subscriberId: string | undefined | null,
    creatorId: string
  ): Promise<boolean> {
    if (!subscriberId || !creatorId) return false;
    
    // If user is the creator, they have access to their own content
    if (subscriberId === creatorId) return true;
    
    const { data } = await supabase
      .from('creator_subscriptions')
      .select('status')
      .eq('subscriber_id', subscriberId)
      .eq('creator_id', creatorId)
      .eq('status', 'active')
      .single();
    
    return !!data;
  },

  /**
   * Get all active creator subscriptions for a user
   * @param userId - User ID to get subscriptions for
   * @returns Array of subscriptions with creator profile info
   */
  async getUserSubscriptions(userId: string): Promise<CreatorSubscriptionWithProfile[]> {
    const { data } = await supabase
      .from('creator_subscriptions')
      .select(`
        *,
        creator:creator_id (
          id, username, avatar_url
        )
      `)
      .eq('subscriber_id', userId)
      .eq('status', 'active');
    
    return data || [];
  },

  /**
   * Get all subscribers for a creator
   * @param creatorId - Creator ID to get subscribers for
   * @returns Array of subscriptions with subscriber profile info
   */
  async getCreatorSubscribers(creatorId: string): Promise<CreatorSubscriptionWithProfile[]> {
    const { data } = await supabase
      .from('creator_subscriptions')
      .select(`
        *,
        subscriber:subscriber_id (
          id, username, avatar_url
        )
      `)
      .eq('creator_id', creatorId)
      .eq('status', 'active');
    
    return data || [];
  },

  /**
   * Check if a creator has enabled subscriptions
   * @param creatorId - Creator ID to check
   * @returns Object with enabled status and price
   */
  async getCreatorSubscriptionDetails(creatorId: string): Promise<{ 
    enabled: boolean;
    price: number | null;
  }> {
    const { data } = await supabase
      .from('profiles')
      .select('subscriptions_enabled, subscription_price')
      .eq('id', creatorId)
      .single();
    
    return {
      enabled: data?.subscriptions_enabled || false,
      price: data?.subscription_price || null
    };
  },

  /**
   * Subscribe to a creator - creates a checkout session
   * @param subscriberId - User ID subscribing
   * @param creatorId - Creator ID to subscribe to
   * @returns URL to checkout session
   */
  async subscribeToCreator(
    subscriberId: string, 
    creatorId: string
  ): Promise<{ sessionUrl: string }> {
    // Check if creator has enabled subscriptions
    const { enabled, price } = await this.getCreatorSubscriptionDetails(creatorId);
    
    if (!enabled) {
      throw new Error('This creator does not have subscriptions enabled');
    }

    if (!price) {
      throw new Error('This creator has not set a subscription price');
    }
    
    // Call Edge Function to create Stripe checkout session
    const { data, error } = await supabase.functions.invoke('create-creator-subscription', {
      body: { 
        subscriberId, 
        creatorId,
        priceAmount: price 
      }
    });
    
    if (error) {
      console.error('Error creating subscription:', error);
      throw new Error('Failed to create subscription');
    }
    
    return data;
  },

  /**
   * Cancel a subscription to a creator
   * @param subscriberId - User ID cancelling subscription
   * @param creatorId - Creator ID subscription is for
   */
  async cancelSubscription(
    subscriberId: string, 
    creatorId: string
  ): Promise<void> {
    // Find subscription
    const { data } = await supabase
      .from('creator_subscriptions')
      .select('id')
      .eq('subscriber_id', subscriberId)
      .eq('creator_id', creatorId)
      .eq('status', 'active')
      .single();
      
    if (!data) {
      throw new Error('Subscription not found');
    }
    
    // Call Edge Function to cancel subscription
    const { error } = await supabase.functions.invoke('cancel-creator-subscription', {
      body: { subscriptionId: data.id }
    });
    
    if (error) {
      console.error('Error cancelling subscription:', error);
      throw new Error('Failed to cancel subscription');
    }
  },

  /**
   * Enable or disable subscriptions for a creator
   * @param creatorId - Creator ID making the change
   * @param enabled - Whether subscriptions should be enabled
   * @param price - Optional price to set
   */
  async updateCreatorSubscriptionSettings(
    creatorId: string,
    enabled: boolean,
    price?: number
  ): Promise<void> {
    const updateData: { subscriptions_enabled: boolean; subscription_price?: number } = {
      subscriptions_enabled: enabled
    };

    if (price !== undefined) {
      updateData.subscription_price = price;
    }

    const { error } = await supabase
      .from('profiles')
      .update(updateData)
      .eq('id', creatorId);

    if (error) {
      console.error('Error updating subscription settings:', error);
      throw new Error('Failed to update subscription settings');
    }
  }
};
