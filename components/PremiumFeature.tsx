import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { PremiumFeature as PremiumFeatureEnum, premiumFeatureDetails } from '@/utils/premiumFeatures';

type PremiumFeatureProps = {
  isPremium: boolean;
  feature: PremiumFeatureEnum;
  premiumContent: React.ReactNode;
  freeContent?: React.ReactNode;
  showUpgradePrompt?: boolean;
};

/**
 * A component that conditionally renders content based on the user's premium status
 * For premium users, shows the premium content
 * For free users, shows either the freeContent if provided, or a default upgrade prompt
 */
export const PremiumFeature: React.FC<PremiumFeatureProps> = ({
  isPremium,
  feature,
  premiumContent,
  freeContent,
  showUpgradePrompt = true
}) => {
  const theme = useTheme();
  const featureDetails = premiumFeatureDetails[feature];
  
  if (isPremium) {
    return <>{premiumContent}</>;
  }
  
  if (freeContent) {
    return <>{freeContent}</>;
  }
  
  if (showUpgradePrompt) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background.secondary }]}>
        <Lock size={24} color={theme.colors.text.secondary} />
        <Text style={[styles.text, { color: theme.colors.text.primary }]}>
          {`${featureDetails.name} is an Arc+ feature`}
        </Text>
        <Text style={[styles.description, { color: theme.colors.text.secondary }]}>
          {featureDetails.upsellMessage}
        </Text>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.colors.silver.primary }]}
          onPress={() => router.push('/subscription' as any)}
        >
          <Text style={[styles.buttonText, { color: theme.colors.text.primary }]}>
            Upgrade to Arc+
          </Text>
        </TouchableOpacity>
      </View>
    );
  }
  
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
