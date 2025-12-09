import { supabase } from '../lib/supabase';

/**
 * Service to handle Stripe payment and subscription operations
 */
export const stripeService = {
  /**
   * Create checkout session for Arc+ subscription
   * @returns Checkout URL for Stripe
   */
  createPaymentIntent: async () => {
    // Get the current session for auth token
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session?.access_token) {
      throw new Error('User not authenticated');
    }
    
    const { data, error } = await supabase.functions.invoke('create-arc-plus-subscription', {
      method: 'POST',
      body: {},
      headers: {
        Authorization: `Bearer ${session.access_token}`
      }
    });
    
    if (error) throw error;
    
    // Format the response to match the expected shape
    // This maintains backwards compatibility with existing code
    return {
      clientSecret: data.sessionUrl,  // We're using sessionUrl instead of clientSecret
      subscriptionId: 'arc_plus'      // Placeholder for compatibility
    };
  },
  
  /**
   * Get Stripe customer portal URL for managing subscription
   * @returns Portal URL
   */
  getCustomerPortal: async () => {
    const { data, error } = await supabase.functions.invoke('get-customer-portal', {});
    
    if (error) throw error;
    return data.url;
  },
  
  /**
   * Get user's current subscription status
   * @param userId User ID
   * @returns Subscription details
   */
  getSubscriptionStatus: async (userId: string) => {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('status, tier, current_period_end')
      .eq('user_id', userId)
      .single();
      
    if (error) {
      // If no subscription found, return default values
      if (error.code === 'PGRST116') {
        return {
          status: 'inactive',
          tier: 'free',
          current_period_end: null
        };
      }
      throw error;
    }
    
    return data;
  },
  
  /**
   * Cancel user subscription
   * @returns Success status
   */
  cancelSubscription: async () => {
    const { data, error } = await supabase.functions.invoke('cancel-subscription', {});
    
    if (error) throw error;
    return data;
  },
  
  /**
   * Check if user has active premium (Arc+) subscription
   * @param userId User ID
   * @returns Boolean indicating if user has premium access
   */
  hasPremiumAccess: async (userId: string): Promise<boolean> => {
    if (!userId) return false;
    
    try {
      const subscription = await stripeService.getSubscriptionStatus(userId);
      return subscription.status === 'active' && subscription.tier === 'premium';
    } catch (error) {
      console.error('Error checking premium access:', error);
      return false;
    }
  }
};
