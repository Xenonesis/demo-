import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { stripeService } from '@/services/stripeService';

/**
 * Custom hook to check if the current user has premium (Arc+) access
 * This checks both the local subscription_tier in the profiles table
 * and verifies with Stripe if needed
 */
export const usePremiumStatus = () => {
  const { user } = useAuth();
  
  const {
    data: isPremium,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['premium-status', user?.id],
    queryFn: async () => {
      if (!user) return false;

      try {
        // First check local database for subscription status
        const { data: profile } = await supabase
          .from('profiles')
          .select('subscription_tier')
          .eq('id', user.id)
          .single();

        // If database shows premium, verify with Stripe service
        if (profile?.subscription_tier === 'premium') {
          try {
            // Double-verify with Stripe that subscription is active
            const stripeStatus = await stripeService.hasPremiumAccess(user.id);
            
            // If there's a mismatch (e.g., subscription canceled but DB not updated),
            // update the local database
            if (!stripeStatus && profile.subscription_tier === 'premium') {
              await supabase
                .from('profiles')
                .update({ subscription_tier: 'free' })
                .eq('id', user.id);
              return false;
            }
            
            return stripeStatus;
          } catch (error) {
            console.error('Error verifying subscription with Stripe:', error);
            // Fall back to database value on Stripe API error
            return profile?.subscription_tier === 'premium';
          }
        }
        
        return profile?.subscription_tier === 'premium';
      } catch (error) {
        console.error('Error checking premium status:', error);
        return false;
      }
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
  });

  return {
    isPremium: !!isPremium,
    isLoading,
    error,
    refetch
  };
};
