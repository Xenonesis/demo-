/**
 * Arc+ Subscription Service
 * 
 * Handles the subscription flow for Arc+ premium accounts
 * This is separate from creator subscriptions, as it updates different database tables
 */
import { supabase } from '@/lib/supabase';
import { Platform, Linking } from 'react-native';

/**
 * Subscribe the current user to Arc+
 * @returns A promise resolving to an object with checkout URL or error
 */
export const subscribeToArcPlus = async (): Promise<{ checkoutUrl?: string; error?: string }> => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session?.access_token) {
      return { error: 'User not authenticated' };
    }
    
    // Call the Edge Function to create a Stripe checkout session
    const { data, error } = await supabase.functions.invoke('create-arc-plus-subscription', {
      method: 'POST',
      body: {},
      headers: {
        Authorization: `Bearer ${session.access_token}`
      }
    });
    
    if (error) {
      console.error('Error creating Arc+ subscription:', error);
      return { error: error.message || 'Failed to create subscription' };
    }
    
    if (!data?.sessionUrl) {
      return { error: 'No checkout URL returned' };
    }
    
    return { checkoutUrl: data.sessionUrl };
    
  } catch (error) {
    console.error('Error in subscribeToArcPlus:', error);
    return { error: error instanceof Error ? error.message : 'Unknown error occurred' };
  }
};

/**
 * Check if the current user has an active Arc+ subscription
 * @returns Promise resolving to boolean indicating premium status
 */
export const checkArcPlusStatus = async (): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return false;
    
    const { data, error } = await supabase
      .from('profiles')
      .select('subscription_tier')
      .eq('id', user.id)
      .single();
      
    if (error || !data) return false;
    
    return data.subscription_tier === 'premium';
  } catch (error) {
    console.error('Error checking Arc+ status:', error);
    return false;
  }
};

/**
 * Open the Arc+ subscription page
 * This is a helper function to navigate to the subscription page
 */
export const openArcPlusSubscriptionPage = async () => {
  try {
    if (Platform.OS === 'web') {
      // For web, use router or window.location
      window.location.href = '/subscription';
    } else {
      // For mobile, use Linking
      await Linking.openURL('/subscription');
    }
    return true;
  } catch (error) {
    console.error('Error opening subscription page:', error);
    return false;
  }
};
