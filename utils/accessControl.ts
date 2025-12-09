import { Alert } from 'react-native';
import { router } from 'expo-router';
import { usePremiumStatus } from '@/hooks/usePremiumStatus';
import { PremiumFeature, premiumFeatureDetails } from './premiumFeatures';

/**
 * Utility function to check if a user has premium access
 * @param isPremium Boolean indicating if the user has premium access
 * @param feature The premium feature being accessed (from PremiumFeature enum)
 * @param showAlert Whether to show an alert prompting upgrade
 * @returns Boolean indicating if access is granted
 */
export const checkPremiumAccess = (
  isPremium: boolean, 
  feature: PremiumFeature, 
  showAlert = true
): boolean => {
  if (isPremium) return true;

  const featureInfo = premiumFeatureDetails[feature];

  if (showAlert) {
    Alert.alert(
      `${featureInfo.name} is an Arc+ Feature`,
      `${featureInfo.upsellMessage}. Creator features are automatically enabled when you upgrade!`,
      [
        { text: 'Not Now', style: 'cancel' },
        { text: 'Upgrade', onPress: () => router.push('/subscription' as any) }
      ]
    );
  }

  return false;
};

/**
 * Wrapper function for premium features that takes a feature enum, access check function,
 * and callback function. Only executes the callback if access is granted.
 * @param feature The premium feature being accessed (from PremiumFeature enum)
 * @param isPremium Boolean indicating if the user has premium access
 * @param callback Function to execute if access is granted
 * @param showAlert Whether to show an alert prompting upgrade
 */
export const withPremiumAccess = (
  feature: PremiumFeature,
  isPremium: boolean,
  callback: () => void,
  showAlert = true
): void => {
  if (checkPremiumAccess(isPremium, feature, showAlert)) {
    callback();
  }
};

/**
 * Legacy method for backward compatibility
 * @deprecated Use with feature enum instead
 */
export const checkPremiumAccessByName = (isPremium: boolean, featureName: string, showAlert = true): boolean => {
  if (isPremium) return true;

  if (showAlert) {
    Alert.alert(
      `${featureName} is an Arc+ Feature`,
      'Upgrade to Arc+ to access this and other premium features. Creator features are automatically enabled!',
      [
        { text: 'Not Now', style: 'cancel' },
        { text: 'Upgrade', onPress: () => router.push('/subscription' as any) }
      ]
    );
  }

  return false;
};

/**
 * Wrapper component for premium features that requires subscription
 * Can be used for UI elements or features that should only be accessible
 * to premium users, showing alternate content for free users
 * 
 * Usage: 
 * <PremiumFeature
 *   isPremium={isPremium}
 *   feature={PremiumFeature.Commenting}
 *   premiumContent={<CommentSection />}
 *   freeContent={<UpgradePrompt />}
 * />
 */
/**
 * Higher-order component that wraps a component with premium access control
 * @param Component The component to wrap
 * @param feature The premium feature to check
 * @returns A new component that only renders if the user has premium access
 */
export const withPremiumAccessComponent = <T extends Record<string, unknown>>(
  Component: React.ComponentType<T>,
  feature: PremiumFeature
) => {
  return (props: T & { isPremium: boolean; onAccessDenied?: () => void }) => {
    const { isPremium, onAccessDenied, ...rest } = props;
    
    const handleAccess = () => {
      const hasAccess = checkPremiumAccess(isPremium, feature, true);
      
      if (!hasAccess && onAccessDenied) {
        onAccessDenied();
      }
      
      return hasAccess;
    };

    return isPremium ? <Component {...rest as unknown as T} /> : null;
  };
};
