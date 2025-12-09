/**
 * Component for creators to manage their subscription settings
 * Allows enabling/disabling subscriptions and setting price
 */
import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { creatorSubscriptionService } from '@/services/creatorSubscriptionService';
import { usePremiumStatus } from '@/hooks/usePremiumStatus';
import { PremiumFeature } from '@/utils/premiumFeatures';
import { PremiumFeature as PremiumFeatureComponent } from '@/components/PremiumFeature';

/**
 * Component for managing creator subscription settings
 * Only visible/usable by the creator themselves
 */
export const CreatorSubscriptionSettings: React.FC = () => {
  const theme = useTheme();
  const { user } = useAuth();
  const { isPremium } = usePremiumStatus();
  const queryClient = useQueryClient();
  
  const [isEditing, setIsEditing] = useState(false);
  const [price, setPrice] = useState<string>('');
  const [isEnabled, setIsEnabled] = useState(false);
  
  // Get current subscription settings
  const { data: settings, isLoading } = useQuery({
    queryKey: ['creatorSubscriptionSettings', user?.id],
    queryFn: () => creatorSubscriptionService.getCreatorSubscriptionDetails(user?.id as string),
    enabled: !!user?.id,
    onSuccess: (data) => {
      setIsEnabled(data.enabled);
      setPrice(data.price?.toString() || '4.99');
    }
  });
  
  // Mutation to update subscription settings
  const { mutate: updateSettings, isPending } = useMutation({
    mutationFn: () => creatorSubscriptionService.updateCreatorSubscriptionSettings(
      user?.id as string,
      isEnabled,
      parseFloat(price) || 4.99
    ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['creatorSubscriptionSettings', user?.id] });
      setIsEditing(false);
      Alert.alert('Success', 'Your subscription settings have been updated');
    },
    onError: (error) => {
      Alert.alert('Error', `Failed to update settings: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  });
  
  // If not a premium user, show upgrade prompt
  if (!isPremium) {
    return (
      <PremiumFeatureComponent
        isPremium={isPremium}
        feature={PremiumFeature.SUBSCRIPTIONS}
        premiumContent={<></>}
      />
    );
  }
  
  // Show loading state
  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color={theme.colors.silver.primary} />
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background.secondary }]}>
      <Text style={[styles.title, { color: theme.colors.text.primary }]}>
        Subscription Settings
      </Text>
      
      <View style={styles.settingRow}>
        <Text style={[styles.settingLabel, { color: theme.colors.text.secondary }]}>
          Enable subscriptions
        </Text>
        <Switch
          value={isEnabled}
          onValueChange={setIsEnabled}
          trackColor={{ false: '#3e3e3e', true: theme.colors.silver.dark }}
          thumbColor={isEnabled ? theme.colors.silver.primary : '#f4f3f4'}
        />
      </View>
      
      <View style={styles.settingRow}>
        <Text style={[styles.settingLabel, { color: theme.colors.text.secondary }]}>
          Monthly price
        </Text>
        {isEditing ? (
          <TextInput
            style={[styles.priceInput, { 
              color: theme.colors.text.primary,
              backgroundColor: theme.colors.background.tertiary 
            }]}
            value={price}
            onChangeText={setPrice}
            keyboardType="decimal-pad"
            placeholder="e.g. 4.99"
            placeholderTextColor={theme.colors.text.tertiary}
          />
        ) : (
          <Text style={[styles.priceValue, { color: theme.colors.text.primary }]}>
            ${settings?.price?.toFixed(2) || '4.99'}
          </Text>
        )}
      </View>
      
      {isEditing ? (
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.colors.background.tertiary }]}
            onPress={() => setIsEditing(false)}
            disabled={isPending}
          >
            <Text style={[styles.buttonText, { color: theme.colors.text.secondary }]}>
              Cancel
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.colors.silver.primary }]}
            onPress={() => updateSettings()}
            disabled={isPending}
          >
            {isPending ? (
              <ActivityIndicator size="small" color={theme.colors.background.primary} />
            ) : (
              <Text style={[styles.buttonText, { color: theme.colors.background.primary, fontWeight: '600' }]}>
                Save
              </Text>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={[styles.editButton, { backgroundColor: theme.colors.background.tertiary }]}
          onPress={() => setIsEditing(true)}
        >
          <Text style={[styles.buttonText, { color: theme.colors.text.secondary }]}>
            Edit Settings
          </Text>
        </TouchableOpacity>
      )}
      
      <Text style={[styles.description, { color: theme.colors.text.tertiary }]}>
        When enabled, subscribers pay the monthly fee to access your exclusive content.
        You can mark lore logs and quests as subscriber-only.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 6,
    marginVertical: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  settingLabel: {
    fontSize: 16,
  },
  priceInput: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    width: 80,
    textAlign: 'center',
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButton: {
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  description: {
    fontSize: 14,
    marginTop: 16,
    lineHeight: 20,
  },
});
