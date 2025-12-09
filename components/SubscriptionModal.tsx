import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  Linking
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useQueryClient } from '@tanstack/react-query';
import { subscribeToArcPlus } from '@/services/arcPlusSubscriptionService';
import Button from './Button';
import { X, Crown, DollarSign, Bookmark, Sparkles, MessageSquare, BarChart2, Package, Check } from 'lucide-react-native';

interface SubscriptionModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function SubscriptionModal({ visible, onClose }: SubscriptionModalProps) {
  const theme = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Define Arc+ features based on documentation
  const premiumFeatures = [
    {
      id: 'unlimited-quests',
      title: 'Unlimited Quests',
      description: 'Create unlimited quests instead of just one active quest'
    },
    {
      id: 'ai-generator',
      title: 'AI Quest Generator',
      description: 'Access to the AI quest generation tool'
    },
    {
      id: 'creator-tools',
      title: 'Creator Monetization',
      description: 'Enable tipping, subscriptions, and product selling on your profile'
    },
    {
      id: 'commenting',
      title: 'Comments Access',
      description: 'Comment on public lore logs and engage with the community'
    },
    {
      id: 'analytics',
      title: 'Profile Analytics',
      description: 'Access detailed analytics on your content performance'
    },
    {
      id: 'digital-products',
      title: 'Digital Product Sales',
      description: 'Create and sell digital products to your audience'
    }
  ];

  const handleSubscribe = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!user) {
        onClose();
        Alert.alert(
          'Sign In Required',
          'Please sign in to subscribe to Arc+',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Sign In', onPress: () => {
              // Navigate to login screen
              Linking.openURL('/login');
            }}
          ]
        );
        return;
      }
      
      // Create Arc+ subscription checkout using the Edge Function
      const { checkoutUrl, error: subscriptionError } = await subscribeToArcPlus();
      
      if (subscriptionError) {
        setError(subscriptionError);
        return;
      }
      
      if (checkoutUrl) {
        // Close the modal before opening Stripe checkout
        onClose();
        // Open Stripe checkout in browser
        await Linking.openURL(checkoutUrl);
      } else {
        setError('No checkout URL returned');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create subscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View 
        style={[
          styles.overlay,
          { backgroundColor: 'rgba(0, 0, 0, 0.5)' }
        ]}
      >
        <View 
          style={[
            styles.modal,
            { backgroundColor: theme.colors.background.primary }
          ]}
        >
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Crown size={24} color={theme.colors.silver.primary} />
              <Text 
                style={[
                  styles.title,
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                Upgrade to Arc+
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
            >
              <X size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView 
            style={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.pricingCard}>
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
                  €4.99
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

              <Text 
                style={[
                  styles.description,
                  { 
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.secondary 
                  }
                ]}
              >
                Unlock creator monetization features and enhanced questing with Arc+
              </Text>
            </View>

            <View style={styles.featuresContainer}>
              <Text 
                style={[
                  styles.sectionTitle,
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                Arc+ Features
              </Text>

              <View style={styles.featuresList}>
                {premiumFeatures.map((feature) => (
                  <View 
                    key={feature.id}
                    style={[
                      styles.featureItem,
                      { backgroundColor: theme.colors.background.secondary }
                    ]}
                  >
                    <View style={styles.featureIcon}>
                      {feature.id === 'unlimited-quests' && <Bookmark size={20} color={theme.colors.silver.primary} />}
                      {feature.id === 'ai-generator' && <Sparkles size={20} color={theme.colors.silver.primary} />}
                      {feature.id === 'creator-tools' && <DollarSign size={20} color={theme.colors.silver.primary} />}
                      {feature.id === 'commenting' && <MessageSquare size={20} color={theme.colors.silver.primary} />}
                      {feature.id === 'analytics' && <BarChart2 size={20} color={theme.colors.silver.primary} />}
                      {feature.id === 'digital-products' && <Package size={20} color={theme.colors.silver.primary} />}
                    </View>
                    <View style={styles.featureContent}>
                      <Text 
                        style={[
                          styles.featureName,
                          { 
                            fontFamily: theme.fontFamily.medium,
                            color: theme.colors.text.primary 
                          }
                        ]}
                      >
                        {feature.title}
                      </Text>
                      <Text 
                        style={[
                          styles.featureDescription,
                          { 
                            fontFamily: theme.fontFamily.regular,
                            color: theme.colors.text.secondary 
                          }
                        ]}
                      >
                        {feature.description}
                      </Text>
                    </View>
                    <Check size={16} color={theme.colors.silver.primary} />
                  </View>
                ))}
              </View>
            </View>

            {error && (
              <Text 
                style={[
                  styles.errorText,
                  { 
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.accent.error 
                  }
                ]}
              >
                {error}
              </Text>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <Button
              title="Subscribe Now"
              onPress={handleSubscribe}
              loading={loading}
            />
            <Text 
              style={[
                styles.terms,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.tertiary 
                }
              ]}
            >
              By subscribing, you agree to our Terms of Service
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    ...Platform.select({
      web: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
      },
      default: {
        justifyContent: 'flex-end',
      },
    }),
  },
  paymentFormContainer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  modal: {
    width: '100%',
    ...Platform.select({
      web: {
        maxWidth: 600,
        maxHeight: '90%',
        borderRadius: 8,
      },
      default: {
        height: '95%',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 24,
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  pricingCard: {
    padding: 24,
    alignItems: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: 36,
  },
  period: {
    fontSize: 16,
    marginLeft: 4,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    maxWidth: '80%',
  },
  featuresContainer: {
    padding: 24,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 20,
    marginBottom: 16,
  },
  featuresList: {
    gap: 12,
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 6,
    gap: 12,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: 'rgba(147, 51, 234, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureContent: {
    flex: 1,
  },
  featureName: {
    fontSize: 16,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
  },
  freeFeatureName: {
    flex: 1,
    fontSize: 14,
    marginLeft: 12,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  terms: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 12,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
});