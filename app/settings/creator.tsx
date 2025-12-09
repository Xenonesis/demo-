import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView,
  Switch,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
  TouchableOpacity,
  Linking
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import Button from '@/components/Button';
import { Crown, TrendingUp, MessageCircle, DollarSign, ExternalLink } from 'lucide-react-native';
import { Skeleton } from '@/components/Skeleton';

export default function CreatorSettingsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const theme = useTheme();
  const queryClient = useQueryClient();
  
  // States for form fields
  const [creatorFeaturesEnabled, setCreatorFeaturesEnabled] = useState(false);
  const [tippingEnabled, setTippingEnabled] = useState(false);
  const [messagingEnabled, setMessagingEnabled] = useState(false);
  const [subscriptionEnabled, setSubscriptionEnabled] = useState(false);
  const [subscriptionPrice, setSubscriptionPrice] = useState('4.99');
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Check if user is premium
  const { data: userProfile } = useQuery({
    queryKey: ['user-profile'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });
  
  const isPremium = userProfile?.subscription_tier === 'premium';
  
  // Fetch user preferences
  const { data: preferences, isLoading } = useQuery({
    queryKey: ['user-preferences'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user?.id)
        .maybeSingle();
      
      if (error) throw error;
      
      if (!data) {
        // No preferences found, create default preferences
        const { data: newPrefs, error: insertError } = await supabase
          .from('user_preferences')
          .insert({
            user_id: user?.id,
            theme: 'dark',
            notification_settings: { push: true, email: true },
            creator_features_enabled: false,
            tipping_enabled: false,
            messaging_enabled: false,
            subscription_enabled: false,
            subscription_price: 4.99
          })
          .select('*')
          .single();
        
        if (insertError) throw insertError;
        return newPrefs;
      }
      
      return data;
    },
    enabled: !!user?.id,
  });
  
  // Update states when preferences are loaded
  useEffect(() => {
    if (preferences) {
      setCreatorFeaturesEnabled(preferences.creator_features_enabled || false);
      setTippingEnabled(preferences.tipping_enabled || false);
      setMessagingEnabled(preferences.messaging_enabled || false);
      setSubscriptionEnabled(preferences.subscription_enabled || false);
      setSubscriptionPrice(preferences.subscription_price?.toString() || '4.99');
    }
  }, [preferences]);
  
  const handleSave = async () => {
    if (!user) return;
    
    try {
      setSaving(true);
      setError(null);
      
      // Validate subscription price
      const price = parseFloat(subscriptionPrice);
      if (isNaN(price) || price < 0.99 || price > 99.99) {
        throw new Error('Subscription price must be between $0.99 and $99.99');
      }
      
      // Update user preferences (creator_features_enabled is auto-managed by Arc+ status)
      const { error: updateError } = await supabase
        .from('user_preferences')
        .update({
          creator_features_enabled: isPremium, // Always match Arc+ status
          tipping_enabled: isPremium && tippingEnabled,
          messaging_enabled: isPremium && messagingEnabled,
          subscription_enabled: isPremium && subscriptionEnabled,
          subscription_price: price
        })
        .eq('user_id', user.id);
      
      if (updateError) throw updateError;
      
      // Invalidate relevant queries
      await queryClient.invalidateQueries({ queryKey: ['user-preferences'] });
      await queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      await queryClient.invalidateQueries({ queryKey: ['public-profile'] });
      
      // Show success message
      if (Platform.OS === 'web') {
        alert('Creator settings saved successfully!');
      } else {
        Alert.alert('Success', 'Your creator settings have been updated.');
      }
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };
  
  if (isLoading || !user) {
    return (
      <SafeAreaWrapper>
        <Header showBackButton title="Creator Settings" />
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
          {/* Premium badge skeleton */}
          <View style={{ alignItems: 'center', marginBottom: 24 }}>
            <Skeleton width={200} height={40} borderRadius={20} />
          </View>
          
          {/* Section 1 */}
          <View style={{ marginBottom: 24 }}>
            <Skeleton width="50%" height={24} style={{ marginBottom: 16 }} />
            
            {/* Setting row */}
            <View style={{ marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Skeleton width="60%" height={20} />
                <Skeleton width={50} height={30} borderRadius={15} />
              </View>
              <Skeleton width="90%" height={14} />
            </View>
            
            {/* Setting row */}
            <View style={{ marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Skeleton width="55%" height={20} />
                <Skeleton width={50} height={30} borderRadius={15} />
              </View>
              <Skeleton width="85%" height={14} />
            </View>
          </View>
          
          {/* Section 2 */}
          <View style={{ marginBottom: 24 }}>
            <Skeleton width="60%" height={24} style={{ marginBottom: 16 }} />
            
            {/* Setting row */}
            <View style={{ marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Skeleton width="65%" height={20} />
                <Skeleton width={50} height={30} borderRadius={15} />
              </View>
              <Skeleton width="80%" height={14} />
            </View>
            
            {/* Input field */}
            <View>
              <Skeleton width="50%" height={18} style={{ marginBottom: 8 }} />
              <Skeleton width="100%" height={50} borderRadius={8} />
            </View>
          </View>
          
          {/* Save button */}
          <Skeleton width="100%" height={50} borderRadius={8} style={{ marginTop: 16 }} />
        </ScrollView>
      </SafeAreaWrapper>
    );
  }
  
  return (
    <SafeAreaWrapper>
      <Header showBackButton title="Creator Settings" />
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Crown size={24} color={theme.colors.silver.primary} />
            <Text 
              style={[
                styles.sectionTitle,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Creator Features
            </Text>
          </View>
          
          <View 
            style={[
              styles.card,
              { backgroundColor: theme.colors.background.secondary }
            ]}
          >
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text 
                  style={[
                    styles.settingLabel,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  Creator Features Status
                </Text>
                {isPremium ? (
                  <Text 
                    style={[
                      styles.settingDescription,
                      { 
                        fontFamily: theme.fontFamily.regular,
                        color: theme.colors.green || theme.colors.silver.primary
                      }
                    ]}
                  >
                    ✓ Automatically enabled with Arc+ subscription
                  </Text>
                ) : (
                  <TouchableOpacity 
                    onPress={() => router.push('/subscription')}
                    style={styles.upgradeLink}
                  >
                    <Text 
                      style={[
                        styles.settingDescription,
                        { 
                          fontFamily: theme.fontFamily.medium,
                          color: theme.colors.silver.primary,
                          marginRight: 4
                        }
                      ]}
                    >
                      Upgrade to Arc+ to enable creator features
                    </Text>
                    <ExternalLink size={14} color={theme.colors.silver.primary} />
                  </TouchableOpacity>
                )}
              </View>
              {isPremium && (
                <View style={styles.statusIndicator}>
                  <Text style={[styles.statusText, { color: theme.colors.green || theme.colors.silver.primary }]}>ACTIVE</Text>
                </View>
              )}
            </View>
          </View>
          
          {isPremium ? (
            <Text 
              style={[
                styles.infoText,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.tertiary 
                }
              ]}
            >
              Customize which creator features are available on your profile.
            </Text>
          ) : (
            <View style={styles.upgradeBanner}>
              <Text 
                style={[
                  styles.infoText,
                  { 
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.text.tertiary,
                    marginBottom: 8
                  }
                ]}
              >
                Arc+ members get creator features automatically enabled upon upgrade.
              </Text>
              <Button 
                title="Upgrade to Arc+" 
                onPress={() => router.push('/subscription')} 
                variant="primary"
                size="small"
                icon={<Crown size={16} color={theme.colors.background.primary} />}
              />
            </View>
          )}
        </View>
        
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <DollarSign size={24} color={theme.colors.silver.primary} />
            <Text 
              style={[
                styles.sectionTitle,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Tipping
            </Text>
          </View>
          
          <View 
            style={[
              styles.card,
              { 
                backgroundColor: theme.colors.background.secondary,
                opacity: creatorFeaturesEnabled && isPremium ? 1 : 0.6
              }
            ]}
          >
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text 
                  style={[
                    styles.settingLabel,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  Allow Others to Tip You
                </Text>
                <Text 
                  style={[
                    styles.settingDescription,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  Enable one-time tips on your profile
                </Text>
              </View>
              <Switch
                value={tippingEnabled}
                onValueChange={setTippingEnabled}
                trackColor={{ 
                  false: theme.colors.background.tertiary, 
                  true: theme.colors.silver.primary
                }}
                disabled={!isPremium}
              />
            </View>
          </View>
        </View>
        
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <MessageCircle size={24} color={theme.colors.silver.primary} />
            <Text 
              style={[
                styles.sectionTitle,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Messaging
            </Text>
          </View>
          
          <View 
            style={[
              styles.card,
              { 
                backgroundColor: theme.colors.background.secondary,
                opacity: creatorFeaturesEnabled && isPremium ? 1 : 0.6
              }
            ]}
          >
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text 
                  style={[
                    styles.settingLabel,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  Allow Direct Messages
                </Text>
                <Text 
                  style={[
                    styles.settingDescription,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  Let others message you directly
                </Text>
              </View>
              <Switch
                value={messagingEnabled}
                onValueChange={setMessagingEnabled}
                trackColor={{ 
                  false: theme.colors.background.tertiary, 
                  true: theme.colors.silver.primary
                }}
                disabled={!isPremium}
              />
            </View>
          </View>
        </View>
        
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <TrendingUp size={24} color={theme.colors.silver.primary} />
            <Text 
              style={[
                styles.sectionTitle,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Subscriptions
            </Text>
          </View>
          
          <View 
            style={[
              styles.card,
              { 
                backgroundColor: theme.colors.background.secondary,
                opacity: creatorFeaturesEnabled && isPremium ? 1 : 0.6
              }
            ]}
          >
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text 
                  style={[
                    styles.settingLabel,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  Enable Subscriptions
                </Text>
                <Text 
                  style={[
                    styles.settingDescription,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  Allow users to subscribe to your content
                </Text>
              </View>
              <Switch
                value={subscriptionEnabled}
                onValueChange={setSubscriptionEnabled}
                trackColor={{ 
                  false: theme.colors.background.tertiary, 
                  true: theme.colors.silver.primary
                }}
                disabled={!isPremium}
              />
            </View>
            
            {subscriptionEnabled && isPremium && (
              <View style={styles.priceContainer}>
                <Text 
                  style={[
                    styles.priceLabel,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  Monthly Price (€)
                </Text>
                <View 
                  style={[
                    styles.priceInputContainer,
                    { borderColor: theme.colors.border }
                  ]}
                >
                  <Text 
                    style={[
                      styles.currencySymbol,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.text.primary 
                      }
                    ]}
                  >
                    €
                  </Text>
                  <TextInput
                    value={subscriptionPrice}
                    onChangeText={setSubscriptionPrice}
                    keyboardType="decimal-pad"
                    style={[
                      styles.priceInput,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.text.primary 
                      }
                    ]}
                    placeholder="4.99"
                    placeholderTextColor={theme.colors.text.tertiary}
                  />
                </View>
                <Text 
                  style={[
                    styles.priceHint,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.tertiary 
                    }
                  ]}
                >
                  Recommended: €1.99 - €9.99
                </Text>
              </View>
            )}
          </View>
        </View>
        
        {error && (
          <Text 
            style={[
              styles.errorText,
              { 
                fontFamily: theme.fontFamily.medium,
                color: theme.colors.red
              }
            ]}
          >
            {error}
          </Text>
        )}
        
        <Button
          title={saving ? "Saving..." : "Save Settings"}
          onPress={handleSave}
          style={styles.saveButton}
          color="purple"
          disabled={saving}
          icon={saving ? () => <ActivityIndicator size="small" color={theme.colors.background.primary} /> : undefined}
        />
        
        {!isPremium && (
          <View 
            style={[
              styles.upgradeBanner,
              { backgroundColor: 'rgba(147, 51, 234, 0.1)' }
            ]}
          >
            <Crown size={20} color={theme.colors.silver.primary} />
            <Text 
              style={[
                styles.upgradeText,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.silver.primary 
                }
              ]}
            >
              Upgrade to Arc+ to enable creator features
            </Text>
            <Button
              title="Upgrade"
              onPress={() => router.push('/subscription' as any)}
              style={styles.upgradeButton}
              color="purple"
              size="small"
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  upgradeLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  upgradeBanner: {
    alignItems: 'center',
    marginVertical: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(147, 51, 234, 0.3)',
    backgroundColor: 'rgba(147, 51, 234, 0.05)',
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 20,
  },
  card: {
    borderRadius: 6,
    padding: 16,
    marginBottom: 8,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingInfo: {
    flex: 1,
    paddingRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
  },
  infoText: {
    fontSize: 14,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  priceContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  priceLabel: {
    fontSize: 16,
    marginBottom: 8,
  },
  priceInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  currencySymbol: {
    fontSize: 18,
    marginRight: 8,
  },
  priceInput: {
    flex: 1,
    fontSize: 18,
    padding: 0,
  },
  priceHint: {
    fontSize: 12,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  saveButton: {
    marginVertical: 16,
  },
  upgradeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 6,
    marginTop: 8,
  },
  upgradeText: {
    flex: 1,
    fontSize: 14,
    paddingHorizontal: 8,
  },
  upgradeButton: {
    minWidth: 90,
  },
  statusIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  }
});
