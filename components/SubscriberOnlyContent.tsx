/**
 * Component that conditionally renders content based on a user's subscription status to a creator
 * Shows subscription prompt for non-subscribers or allows alternative content
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { useCreatorSubscription } from '@/hooks/useCreatorSubscription';

type SubscriberOnlyContentProps = {
  creatorId: string;
  subscriberContent: React.ReactNode;
  fallbackContent?: React.ReactNode;
  showSubscribePrompt?: boolean;
  creatorName?: string; // Optional display name for the creator
};

/**
 * Component that conditionally renders content based on subscription status
 * 
 * @param creatorId - ID of the creator who owns this content
 * @param subscriberContent - Content to show to subscribers
 * @param fallbackContent - Optional alternative content for non-subscribers
 * @param showSubscribePrompt - Whether to show subscription prompt (default true)
 * @param creatorName - Optional display name of the creator for the prompt
 */
export const SubscriberOnlyContent: React.FC<SubscriberOnlyContentProps> = ({
  creatorId,
  subscriberContent,
  fallbackContent,
  showSubscribePrompt = true,
  creatorName
}) => {
  const theme = useTheme();
  const { isSubscribed, isOwnContent, isLoading } = useCreatorSubscription(creatorId);
  
  // Show loading indicator while checking subscription status
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={theme.colors.silver.primary} />
      </View>
    );
  }
  
  // If subscribed or is the creator's own content, show subscriber content
  if (isSubscribed || isOwnContent) {
    return <>{subscriberContent}</>;
  }
  
  // If alternative content is provided, show that instead
  if (fallbackContent) {
    return <>{fallbackContent}</>;
  }
  
  // Show subscription prompt if enabled
  if (showSubscribePrompt) {
    const creatorDisplayName = creatorName ? `${creatorName}'s` : 'this creator's';
    
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background.secondary }]}>
        <Lock size={24} color={theme.colors.text.secondary} />
        <Text style={[styles.text, { color: theme.colors.text.primary }]}>
          {`Subscriber-only content`}
        </Text>
        <Text style={[styles.description, { color: theme.colors.text.secondary }]}>
          {`Subscribe to access ${creatorDisplayName} exclusive content`}
        </Text>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.colors.silver.primary }]}
          onPress={() => router.push(`/creator/${creatorId}?subscribe=true` as any)}
        >
          <Text style={[styles.buttonText, { color: theme.colors.text.primary }]}>
            Subscribe
          </Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  // No subscription, no fallback, no prompt - render nothing
  return null;
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 6,
    alignItems: 'center',
    marginVertical: 8,
    gap: 12,
  },
  loadingContainer: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },
  text: {
    fontSize: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: -4,
    marginBottom: 4,
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  }
});
