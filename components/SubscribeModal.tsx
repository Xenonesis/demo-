import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity, 
  ActivityIndicator,
  Alert,
  Platform,
  Linking
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useQueryClient } from '@tanstack/react-query';
import Button from '@/components/Button';
import { Crown, X } from 'lucide-react-native';
import { subscribeToCreator } from '@/services/creatorSubscriptionService';
import { usePremiumStatus } from '@/hooks/usePremiumStatus';

interface SubscribeModalProps {
  visible: boolean;
  onClose: () => void;
  creatorId: string;
  creatorName: string;
  subscriptionPrice: number;
}

export default function SubscribeModal({ 
  visible, 
  onClose, 
  creatorId, 
  creatorName,
  subscriptionPrice = 4.99
}: SubscribeModalProps) {
  const theme = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if user has Arc+ premium subscription
  const { isPremium, isLoading: isPremiumLoading } = usePremiumStatus();

  const handleSubscribe = async () => {
    if (!user) {
      if (Platform.OS === 'web') {
        alert('Please sign in to subscribe to creators');
      } else {
        Alert.alert('Sign In Required', 'Please sign in to subscribe to creators');
      }
      onClose();
      return;
    }

    // Check if user has Arc+ subscription
    if (!isPremium) {
      if (Platform.OS === 'web') {
        alert('You need an Arc+ subscription to subscribe to creators. Creator features are automatically enabled when you upgrade!');
      } else {
        Alert.alert(
          'Arc+ Required',
          'You need an Arc+ subscription to subscribe to creators. Creator features will be automatically enabled when you upgrade!',
          [
            { text: 'Not Now', style: 'cancel' },
            { text: 'Upgrade to Arc+', onPress: () => {
                onClose();
                // Navigate to Arc+ subscription page
                Linking.openURL('/subscription');
              }
            }
          ]
        );
      }
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Use creatorSubscriptionService to initiate checkout
      const result = await subscribeToCreator(creatorId);
      
      if (result.error) {
        throw new Error(result.error);
      }
      
      // If on web or running in a browser environment, redirect to checkout URL
      if (result.checkoutUrl) {
        // Close modal before redirecting
        onClose();
        // Open Stripe checkout in browser
        await Linking.openURL(result.checkoutUrl);
      } else {
        throw new Error('No checkout URL returned');
      }
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process subscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View 
          style={[
            styles.modalContainer,
            { backgroundColor: theme.colors.background.primary }
          ]}
        >
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
          >
            <X size={24} color={theme.colors.text.secondary} />
          </TouchableOpacity>

          <View style={styles.header}>
            <Crown size={28} color={theme.colors.silver.primary} />
            <Text 
              style={[
                styles.title,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Subscribe to {creatorName}
            </Text>
            <Text 
              style={[
                styles.subtitle,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              Get access to exclusive content
            </Text>
          </View>

          <View style={styles.priceCard}>
            <View style={styles.priceContainer}>
              <Text 
                style={[
                  styles.price,
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                €{subscriptionPrice.toFixed(2)}
              </Text>
              <Text 
                style={[
                  styles.period,
                  { 
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.secondary 
                  }
                ]}
              >
                /month
              </Text>
            </View>

            <View 
              style={[
                styles.valueProposition,
                { backgroundColor: 'rgba(147, 51, 234, 0.1)' }
              ]}
            >
              <Text 
                style={[
                  styles.valueText,
                  { 
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.silver.primary 
                  }
                ]}
              >
                Cancel anytime • No commitments
              </Text>
            </View>
          </View>

          <View style={styles.benefitsContainer}>
            <Text 
              style={[
                styles.benefitsTitle,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              What you'll get:
            </Text>

            <View style={styles.benefitsList}>
              <View style={styles.benefitItem}>
                <View 
                  style={[
                    styles.bulletPoint,
                    { backgroundColor: theme.colors.silver.primary }
                  ]}
                />
                <Text 
                  style={[
                    styles.benefitText,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  Access to exclusive quests and adventures
                </Text>
              </View>

              <View style={styles.benefitItem}>
                <View 
                  style={[
                    styles.bulletPoint,
                    { backgroundColor: theme.colors.silver.primary }
                  ]}
                />
                <Text 
                  style={[
                    styles.benefitText,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  Early access to new content
                </Text>
              </View>

              <View style={styles.benefitItem}>
                <View 
                  style={[
                    styles.bulletPoint,
                    { backgroundColor: theme.colors.silver.primary }
                  ]}
                />
                <Text 
                  style={[
                    styles.benefitText,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  Premium lore logs and world-building insights
                </Text>
              </View>
            </View>
          </View>

          {error && (
            <Text 
              style={[
                styles.errorText,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: '#ef4444' // Using a direct color value since theme.colors.red doesn't exist
                }
              ]}
            >
              {error}
            </Text>
          )}

          <Button
            title={loading ? "Processing..." : "Subscribe Now"}
            onPress={handleSubscribe}
            style={styles.subscribeButton}
            variant="primary"
            disabled={loading}
            icon={loading ? <ActivityIndicator size="small" color={theme.colors.background.primary} /> : <Crown size={16} color={theme.colors.background.primary} />}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20
  },
  modalContainer: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 8,
    padding: 24,
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    marginTop: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    marginTop: 4,
    textAlign: 'center',
  },
  priceCard: {
    width: '100%',
    borderRadius: 8,
    padding: 16,
    marginVertical: 16,
    borderWidth: 1,
    borderColor: 'rgba(147, 51, 234, 0.3)',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
  },
  price: {
    fontSize: 32,
  },
  period: {
    fontSize: 16,
    marginLeft: 4,
  },
  valueProposition: {
    borderRadius: 8,
    padding: 8,
    marginTop: 12,
    alignItems: 'center',
  },
  valueText: {
    fontSize: 14,
  },
  benefitsContainer: {
    width: '100%',
    marginVertical: 16,
  },
  benefitsTitle: {
    fontSize: 18,
    marginBottom: 12,
  },
  benefitsList: {
    width: '100%',
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  bulletPoint: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  benefitText: {
    fontSize: 16,
    flex: 1,
  },
  errorText: {
    fontSize: 14,
    marginVertical: 8,
    textAlign: 'center',
  },
  subscribeButton: {
    width: '100%',
    marginTop: 16,
  }
});
