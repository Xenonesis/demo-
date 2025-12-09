import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Platform,
  Alert,
  Linking
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { subscribeToArcPlus } from '@/services/arcPlusSubscriptionService';
import { useRouter } from 'expo-router';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import Button from '@/components/Button';
import { Crown, Check, Star, Zap, Shield, Clock, Palette, Award, ChartBar as BarChart, Key, Badge } from 'lucide-react-native';

export default function SubscriptionScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch subscription features
  const { data: features } = useQuery({
    queryKey: ['subscription-features'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('subscription_features')
        .select('*')
        .order('tier', { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  // Group features by tier
  const freeFeatures = features?.filter(f => f.tier === 'free') || [];
  const premiumFeatures = features?.filter(f => f.tier === 'premium') || [];

  const handleSubscribe = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        // Redirect to login if not authenticated
        router.push('/(auth)/login');
        return;
      }

      // Create Arc+ subscription checkout using the Edge Function
      const { checkoutUrl, error: subscriptionError } = await subscribeToArcPlus();
      
      if (subscriptionError) {
        setError(subscriptionError);
        return;
      }
      
      if (checkoutUrl) {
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

  React.useEffect(() => {
    const refreshSubscriptionStatus = async () => {
      // Invalidate queries to refresh user data when they return
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
    };
    
    refreshSubscriptionStatus();
  }, []);

  return (
    <SafeAreaWrapper>
      <Header showBackButton title="Arc+ Subscription" />
      
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Crown size={32} color={theme.colors.silver.primary} />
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
          <Text 
            style={[
              styles.subtitle,
              { 
                fontFamily: theme.fontFamily.regular,
                color: theme.colors.text.secondary 
              }
            ]}
          >
            Unlock the full potential of your questing journey
          </Text>
        </View>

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
            Premium Features
          </Text>

          <View style={styles.featuresList}>
            {premiumFeatures.map((feature, index) => (
              <View 
                key={feature.id}
                style={[
                  styles.featureItem,
                  { backgroundColor: theme.colors.background.secondary }
                ]}
              >
                <View 
                  style={[
                    styles.featureIcon,
                    { backgroundColor: 'rgba(147, 51, 234, 0.1)' }
                  ]}
                >
                  {index === 0 && <Star size={20} color={theme.colors.silver.primary} />}
                  {index === 1 && <Palette size={20} color={theme.colors.silver.primary} />}
                  {index === 2 && <Shield size={20} color={theme.colors.silver.primary} />}
                  {index === 3 && <Zap size={20} color={theme.colors.silver.primary} />}
                  {index === 4 && <Clock size={20} color={theme.colors.silver.primary} />}
                  {index === 5 && <Badge size={20} color={theme.colors.silver.primary} />}
                  {index === 6 && <Award size={20} color={theme.colors.silver.primary} />}
                  {index === 7 && <BarChart size={20} color={theme.colors.silver.primary} />}
                  {index === 8 && <Key size={20} color={theme.colors.silver.primary} />}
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
                    {feature.name}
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

          <Text 
            style={[
              styles.sectionTitle,
              { 
                fontFamily: theme.fontFamily.titleBold,
                color: theme.colors.text.primary 
              }
            ]}
          >
            Free Features
          </Text>

          <View style={styles.featuresList}>
            {freeFeatures.map((feature) => (
              <View 
                key={feature.id}
                style={[
                  styles.featureItem,
                  { backgroundColor: theme.colors.background.secondary }
                ]}
              >
                <Check size={16} color={theme.colors.text.tertiary} />
                <Text 
                  style={[
                    styles.freeFeatureName,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  {feature.name}
                </Text>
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
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    marginTop: 16,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    maxWidth: '80%',
  },
  pricingCard: {
    alignItems: 'center',
    marginBottom: 32,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  price: {
    fontSize: 48,
  },
  period: {
    fontSize: 16,
    marginLeft: 4,
  },
  valueProposition: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  valueText: {
    fontSize: 14,
  },
  featuresContainer: {
    marginBottom: 24,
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
    lineHeight: 20,
  },
  freeFeatureName: {
    flex: 1,
    fontSize: 14,
    marginLeft: 12,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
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
  paymentContainer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
});