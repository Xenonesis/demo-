/**
 * Button component for users to subscribe to creators
 * Handles subscription UI states and initiates Stripe checkout
 */
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useCreatorSubscription } from '@/hooks/useCreatorSubscription';
import { creatorSubscriptionService } from '@/services/creatorSubscriptionService';
import { usePremiumStatus } from '@/hooks/usePremiumStatus';

interface SubscribeButtonProps {
  creatorId: string;
  creatorName?: string;
  price?: number | null;
}

/**
 * Button to subscribe to a creator
 * Shows different states based on subscription status
 */
export const SubscribeButton: React.FC<SubscribeButtonProps> = ({
  creatorId,
  creatorName = 'this creator',
  price
}) => {
  const theme = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { isPremium } = usePremiumStatus();
  const { isSubscribed, isOwnContent, isLoading: checkingSubscription } = useCreatorSubscription(creatorId);
  
  // Query for subscription price if not provided
  const { data: subscriptionDetails, isLoading: loadingDetails } = useMutation({
    mutationFn: () => creatorSubscriptionService.getCreatorSubscriptionDetails(creatorId),
    onSuccess: (data) => {
      if (!data.enabled) {
        Alert.alert(
          'Subscriptions Not Available',
          `${creatorName} has not enabled subscriptions yet.`
        );
      }
    }
  });

  const isLoading = checkingSubscription || loadingDetails;
  
  // Check if Arc+ user
  const handlePremiumCheck = () => {
    if (!isPremium) {
      Alert.alert(
        'Arc+ Required',
        'You need to be an Arc+ subscriber to subscribe to creators.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Upgrade', onPress: () => Linking.openURL('/subscription') }
        ]
      );
      return false;
    }
    return true;
  };
  
  // Subscribe mutation
  const { mutate: subscribe, isPending: isSubscribing } = useMutation({
    mutationFn: () => creatorSubscriptionService.subscribeToCreator(
      user?.id as string,
      creatorId
    ),
    onSuccess: async (data) => {
      // Open checkout URL
      try {
        await Linking.openURL(data.sessionUrl);
        // Invalidate queries after coming back from Stripe
        queryClient.invalidateQueries({ 
          queryKey: ['creatorSubscription', user?.id, creatorId]
        });
      } catch (error) {
        Alert.alert(
          'Error',
          'Could not open checkout page. Please try again.'
        );
      }
    },
    onError: (error) => {
      Alert.alert(
        'Error',
        `Failed to start subscription: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
  });
  
  // Cancel subscription mutation
  const { mutate: cancel, isPending: isCancelling } = useMutation({
    mutationFn: () => creatorSubscriptionService.cancelSubscription(
      user?.id as string,
      creatorId
    ),
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ['creatorSubscription', user?.id, creatorId]
      });
      Alert.alert(
        'Subscription Cancelled',
        `Your subscription to ${creatorName} will remain active until the end of the current billing period.`
      );
    },
    onError: (error) => {
      Alert.alert(
        'Error',
        `Failed to cancel subscription: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
  });
  
  // Handle subscription action
  const handlePress = () => {
    if (!user) {
      Alert.alert(
        'Sign In Required',
        'You need to be signed in to subscribe.'
      );
      return;
    }
    
    if (isSubscribed) {
      // Show confirmation before cancelling
      Alert.alert(
        'Cancel Subscription?',
        `Are you sure you want to cancel your subscription to ${creatorName}?`,
        [
          { text: 'No', style: 'cancel' },
          { text: 'Yes', onPress: () => cancel() }
        ]
      );
    } else {
      // Check if premium user before subscribing
      if (handlePremiumCheck()) {
        subscribe();
      }
    }
  };
  
  // Don't show the button for the creator themselves
  if (isOwnContent) {
    return null;
  }
  
  // Show loading state
  if (isLoading) {
    return (
      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.colors.background.tertiary }]}
        disabled={true}
      >
        <ActivityIndicator size="small" color={theme.colors.text.secondary} />
      </TouchableOpacity>
    );
  }
  
  // Subscription active
  if (isSubscribed) {
    return (
      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.colors.background.tertiary }]}
        onPress={handlePress}
        disabled={isCancelling}
      >
        {isCancelling ? (
          <ActivityIndicator size="small" color={theme.colors.text.secondary} />
        ) : (
          <Text style={[styles.buttonText, { color: theme.colors.text.secondary }]}>
            Subscribed
          </Text>
        )}
      </TouchableOpacity>
    );
  }
  
  // Not subscribed
  const displayPrice = price || subscriptionDetails?.price || '4.99';
  
  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: theme.colors.silver.primary }]}
      onPress={handlePress}
      disabled={isSubscribing}
    >
      {isSubscribing ? (
        <ActivityIndicator size="small" color={theme.colors.background.primary} />
      ) : (
        <Text style={[styles.buttonText, { color: theme.colors.background.primary, fontWeight: '600' }]}>
          {`Subscribe $${displayPrice}/month`}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
