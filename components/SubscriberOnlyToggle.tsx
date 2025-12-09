/**
 * Toggle component for creators to mark content as subscriber-only
 * Only shown to the content owner and only if they have subscriptions enabled
 */
import React from 'react';
import { View, Text, Switch, StyleSheet, ActivityIndicator } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { creatorSubscriptionService } from '@/services/creatorSubscriptionService';

interface SubscriberOnlyToggleProps {
  contentType: 'lore_logs' | 'quests';
  contentId: string;
  isSubscribersOnly: boolean;
  creatorId: string;
}

/**
 * Toggle component for creators to mark their content as subscriber-only
 */
export const SubscriberOnlyToggle: React.FC<SubscriberOnlyToggleProps> = ({
  contentType,
  contentId,
  isSubscribersOnly,
  creatorId
}) => {
  const theme = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  // Only show this component to the content creator
  const isOwner = user?.id === creatorId;
  
  // Check if creator has subscriptions enabled
  const { data: subscriptionDetails, isLoading: checkingSettings } = useQuery({
    queryKey: ['creatorSubscriptionSettings', creatorId],
    queryFn: () => creatorSubscriptionService.getCreatorSubscriptionDetails(creatorId),
    enabled: isOwner,
  });
  
  // Mutation to toggle subscriber-only status
  const { mutate: toggleSubscriberOnly, isPending } = useMutation({
    mutationFn: async (newValue: boolean) => {
      const { error } = await supabase
        .from(contentType)
        .update({ subscribers_only: newValue })
        .eq('id', contentId);
        
      if (error) throw error;
      return newValue;
    },
    onSuccess: () => {
      // Invalidate content queries to refresh the UI
      queryClient.invalidateQueries({ 
        queryKey: [contentType, contentId]
      });
    }
  });
  
  // Don't show if not the owner or subscriptions not enabled
  if (!isOwner || checkingSettings || !subscriptionDetails?.enabled) {
    return null;
  }
  
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background.secondary }]}>
      <View style={styles.row}>
        <Text style={[styles.label, { color: theme.colors.text.primary }]}>
          Subscriber-only content
        </Text>
        {isPending ? (
          <ActivityIndicator size="small" color={theme.colors.silver.primary} />
        ) : (
          <Switch
            value={isSubscribersOnly}
            onValueChange={(value) => toggleSubscriberOnly(value)}
            trackColor={{ false: '#3e3e3e', true: theme.colors.silver.dark }}
            thumbColor={isSubscribersOnly ? theme.colors.silver.primary : '#f4f3f4'}
          />
        )}
      </View>
      {isSubscribersOnly && (
        <Text style={[styles.hint, { color: theme.colors.text.tertiary }]}>
          Only your subscribers can view this content
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 15,
    fontWeight: '500',
  },
  hint: {
    fontSize: 13,
    marginTop: 4,
  },
});
