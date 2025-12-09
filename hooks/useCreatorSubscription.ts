/**
 * Custom hook to check if the current user is subscribed to a specific creator
 * Uses React Query for caching and automatic revalidation
 */
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { creatorSubscriptionService } from '@/services/creatorSubscriptionService';

/**
 * Hook to check if current user is subscribed to a specific creator
 * @param creatorId - ID of the creator to check subscription for
 * @returns Object with subscription status and loading state
 */
export function useCreatorSubscription(creatorId: string | undefined) {
  const { user } = useAuth();
  
  const { data: isSubscribed, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['creatorSubscription', user?.id, creatorId],
    queryFn: () => creatorSubscriptionService.isSubscribedToCreator(
      user?.id,
      creatorId as string
    ),
    // Only run query if we have both user ID and creator ID
    enabled: !!user?.id && !!creatorId,
    // Keep cached data for 5 minutes
    staleTime: 5 * 60 * 1000,
  });
  
  return {
    isSubscribed: !!isSubscribed,
    isOwnContent: user?.id === creatorId,
    isLoading,
    isError,
    error,
    refetch
  };
}

/**
 * Hook to get all creators a user is subscribed to
 * @returns Array of creator subscriptions with profile data
 */
export function useUserSubscriptions() {
  const { user } = useAuth();
  
  const { 
    data: subscriptions,
    isLoading,
    isError,
    error,
    refetch 
  } = useQuery({
    queryKey: ['userSubscriptions', user?.id],
    queryFn: () => creatorSubscriptionService.getUserSubscriptions(user?.id as string),
    enabled: !!user?.id,
    // Keep cached data for 5 minutes
    staleTime: 5 * 60 * 1000,
  });
  
  return {
    subscriptions: subscriptions || [],
    isLoading,
    isError,
    error,
    refetch
  };
}

/**
 * Hook to get all subscribers for a creator
 * @param creatorId - ID of the creator
 * @returns Array of subscribers with profile data
 */
export function useCreatorSubscribers(creatorId: string) {
  const { 
    data: subscribers,
    isLoading,
    isError,
    error,
    refetch 
  } = useQuery({
    queryKey: ['creatorSubscribers', creatorId],
    queryFn: () => creatorSubscriptionService.getCreatorSubscribers(creatorId),
    enabled: !!creatorId,
    // Keep cached data for 5 minutes
    staleTime: 5 * 60 * 1000,
  });
  
  return {
    subscribers: subscribers || [],
    isLoading,
    isError,
    error,
    refetch
  };
}
