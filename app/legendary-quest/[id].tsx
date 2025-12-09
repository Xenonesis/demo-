import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
  Modal,
  Dimensions
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { 
  Crown, 
  Star, 
  Sparkles, 
  Check, 
  Mail, 
  MessageSquare,
  Bookmark,
  UserPlus
} from 'lucide-react-native';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import Button from '@/components/Button';
import FollowButton from '@/components/FollowButton';
import { Skeleton } from '@/components/Skeleton';

const { width: screenWidth } = Dimensions.get('window');

export default function LegendaryQuestDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);
  const [enquiryMessage, setEnquiryMessage] = useState('');
  const [enquiryEmail, setEnquiryEmail] = useState('');
  const [loading, setLoading] = useState(false);

  // Fetch legendary quest data
  const { data: quest, isLoading } = useQuery({
    queryKey: ['legendary-quest', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('legendary_quests')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Check if quest is in bucket list
  const { data: isInBucketList } = useQuery({
    queryKey: ['bucket-list', user?.id, id],
    queryFn: async () => {
      const { data } = await supabase
        .from('bucket_list')
        .select()
        .eq('user_id', user?.id)
        .eq('quest_id', id)
        .maybeSingle();
      
      return !!data;
    },
    enabled: !!user?.id && !!id,
  });

  const toggleBucketList = async () => {
    if (!user || !id) return;
    
    try {
      if (isInBucketList) {
        await supabase
          .from('bucket_list')
          .delete()
          .eq('user_id', user.id)
          .eq('quest_id', id);
      } else {
        await supabase
          .from('bucket_list')
          .insert({
            user_id: user.id,
            quest_id: id,
          });
      }

      await queryClient.invalidateQueries({ queryKey: ['bucket-list'] });
    } catch (error) {
      console.error('Error toggling bucket list:', error);
    }
  };

  const handleEnquiry = async () => {
    if (!enquiryMessage.trim()) {
      Alert.alert('Error', 'Please tell us what draws you to this quest');
      return;
    }

    if (!user && !enquiryEmail.trim()) {
      Alert.alert('Error', 'Please provide your email address');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('legendary_interest')
        .insert({
          quest_id: id,
          user_id: user?.id || null,
          email: user ? null : enquiryEmail,
          message: enquiryMessage,
        });

      if (error) throw error;

      setShowEnquiryModal(false);
      setEnquiryMessage('');
      setEnquiryEmail('');

      if (Platform.OS === 'web') {
        alert('Thank you for your interest! We\'ll be in touch soon.');
      } else {
        Alert.alert(
          'Enquiry Sent!',
          'Thank you for your interest! We\'ll be in touch soon.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error submitting enquiry:', error);
      Alert.alert('Error', 'Failed to submit enquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return `€${price.toLocaleString()}`;
  };

  if (isLoading || !quest) {
    return (
      <SafeAreaWrapper>
        <Header showBackButton />
        <ScrollView style={styles.container}>
          {/* Image skeleton */}
          <Skeleton width={screenWidth} height={400} borderRadius={0} />
          
          <View style={styles.content}>
            {/* Legendary badge skeleton */}
            <View style={{ alignItems: 'center', marginBottom: 20 }}>
              <Skeleton width={120} height={32} borderRadius={16} />
            </View>
            
            {/* Title skeleton */}
            <Skeleton width="90%" height={32} style={{ marginBottom: 16 }} />
            <Skeleton width="70%" height={24} style={{ marginBottom: 24 }} />
            
            {/* Author section skeleton */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24 }}>
              <Skeleton width={48} height={48} borderRadius={24} style={{ marginRight: 12 }} />
              <View style={{ flex: 1 }}>
                <Skeleton width="50%" height={18} style={{ marginBottom: 6 }} />
                <Skeleton width="35%" height={14} />
              </View>
            </View>
            
            {/* Description skeleton */}
            <View style={{ marginBottom: 24 }}>
              <Skeleton width="30%" height={20} style={{ marginBottom: 12 }} />
              <Skeleton width="100%" height={16} style={{ marginBottom: 8 }} />
              <Skeleton width="95%" height={16} style={{ marginBottom: 8 }} />
              <Skeleton width="88%" height={16} />
            </View>
            
            {/* Stats skeleton */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 24 }}>
              <Skeleton width={100} height={70} borderRadius={8} />
              <Skeleton width={100} height={70} borderRadius={8} />
              <Skeleton width={100} height={70} borderRadius={8} />
            </View>
            
            {/* Action buttons skeleton */}
            <View style={{ gap: 12 }}>
              <Skeleton width="100%" height={50} borderRadius={8} />
              <Skeleton width="100%" height={50} borderRadius={8} />
            </View>
          </View>
        </ScrollView>
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Image source={{ uri: quest.image_url }} style={styles.heroImage} />
        
        <View style={styles.headerOverlay}>
          <Header showBackButton />
        </View>

        <View style={[styles.content, { backgroundColor: theme.colors.background.primary }]}>
          {/* Legendary Badge */}
          <View style={[styles.legendaryBadge, { backgroundColor: theme.colors.silver.primary }]}>
            <Crown size={20} color={theme.colors.text.primary} />
            <Text 
              style={[
                styles.legendaryText,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              LEGENDARY QUEST
            </Text>
            <Sparkles size={16} color={theme.colors.text.primary} />
          </View>

          <View style={styles.titleSection}>
            <Text 
              style={[
                styles.title,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              {quest.title}
            </Text>
            
            <View style={[styles.priceCard, { backgroundColor: theme.colors.background.secondary }]}>
              <Text 
                style={[
                  styles.priceLabel,
                  { 
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.tertiary 
                  }
                ]}
              >
                Price
              </Text>
              <Text 
                style={[
                  styles.price,
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.silver.primary 
                  }
                ]}
              >
                {formatPrice(quest.price)}
              </Text>
            </View>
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
            {quest.description}
          </Text>

          <View style={styles.includesSection}>
            <Text 
              style={[
                styles.sectionTitle,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              What's Included
            </Text>
            
            {quest.includes.map((item: string, index: number) => (
              <View key={index} style={styles.includeItem}>
                <Check size={20} color={theme.colors.silver.primary} />
                <Text 
                  style={[
                    styles.includeText,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  {item}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.actionSection}>
            <View style={styles.actionRow}>
              <FollowButton userId="8ebc1d7d-a1e3-465a-a85e-4b7f733cb300" style={styles.followButton} />
              
              {user && (
                <Button
                  title={isInBucketList ? "In Bucket List" : "Add to Bucket List"}
                  onPress={toggleBucketList}
                  variant={isInBucketList ? "outline" : "primary"}
                  style={styles.bucketButton}
                />
              )}
            </View>

            <Button
              title="I Want This Quest"
              onPress={() => setShowEnquiryModal(true)}
              style={styles.enquiryButton}
            />
          </View>
        </View>
      </ScrollView>

      {/* Enquiry Modal */}
      <Modal
        visible={showEnquiryModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowEnquiryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, { backgroundColor: theme.colors.background.primary }]}>
            <View style={styles.modalHeader}>
              <Text 
                style={[
                  styles.modalTitle,
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                Express Interest
              </Text>
              <TouchableOpacity
                onPress={() => setShowEnquiryModal(false)}
                style={styles.closeButton}
              >
                <Text style={[styles.closeText, { color: theme.colors.text.tertiary }]}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text 
              style={[
                styles.modalDescription,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              Tell us what draws you to this legendary quest
            </Text>

            {!user && (
              <TextInput
                style={[
                  styles.input,
                  { 
                    backgroundColor: theme.colors.background.secondary,
                    color: theme.colors.text.primary,
                    fontFamily: theme.fontFamily.regular,
                  }
                ]}
                placeholder="Your email address"
                placeholderTextColor={theme.colors.text.tertiary}
                value={enquiryEmail}
                onChangeText={setEnquiryEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            )}

            <TextInput
              style={[
                styles.textArea,
                { 
                  backgroundColor: theme.colors.background.secondary,
                  color: theme.colors.text.primary,
                  fontFamily: theme.fontFamily.regular,
                }
              ]}
              placeholder="What draws you to this quest?"
              placeholderTextColor={theme.colors.text.tertiary}
              value={enquiryMessage}
              onChangeText={setEnquiryMessage}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setShowEnquiryModal(false)}
                style={styles.cancelButton}
              />
              <Button
                title="Submit Interest"
                onPress={handleEnquiry}
                loading={loading}
                style={styles.submitButton}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  heroImage: {
    width: '100%',
    height: 320,
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1,
  },
  content: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
    padding: 24,
  },
  legendaryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 6,
    marginBottom: 24,
    gap: 8,
  },
  legendaryText: {
    fontSize: 14,
    letterSpacing: 1,
  },
  titleSection: {
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    marginBottom: 16,
    lineHeight: 38,
  },
  priceCard: {
    padding: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 14,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  price: {
    fontSize: 28,
  },
  description: {
    fontSize: 18,
    lineHeight: 26,
    marginBottom: 32,
  },
  includesSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 24,
    marginBottom: 20,
  },
  includeItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  includeText: {
    fontSize: 16,
    flex: 1,
    lineHeight: 22,
  },
  actionSection: {
    gap: 16,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  followButton: {
    flex: 1,
  },
  bucketButton: {
    flex: 1,
  },
  enquiryButton: {
    width: '100%',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 8,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    fontSize: 18,
  },
  modalDescription: {
    fontSize: 16,
    marginBottom: 20,
    lineHeight: 22,
  },
  input: {
    borderRadius: 6,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
  },
  textArea: {
    borderRadius: 6,
    padding: 16,
    fontSize: 16,
    minHeight: 120,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
  },
  submitButton: {
    flex: 2,
  },
});