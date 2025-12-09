import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity, 
  TextInput,
  Platform,
  ScrollView,
  Alert
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { X, Rocket, CreditCard as Edit3 } from 'lucide-react-native';
import Button from './Button';

interface LaunchQuestModalProps {
  visible: boolean;
  onClose: () => void;
  originalQuest: any;
}

export default function LaunchQuestModal({ 
  visible, 
  onClose,
  originalQuest
}: LaunchQuestModalProps) {
  const theme = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customizeMode, setCustomizeMode] = useState(false);
  
  // Form states
  const [customTitle, setCustomTitle] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  
  const handleClose = () => {
    setCustomizeMode(false);
    setCustomTitle('');
    setCustomDescription('');
    setError(null);
    onClose();
  };

  const handleLaunchQuest = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('You must be logged in to launch a quest');
      }

      if (!originalQuest) {
        throw new Error('Original quest not found');
      }

      // Call the clone_quest function
      const { data, error } = await supabase.rpc('clone_quest', {
        original_quest_id: originalQuest.id,
        cloner_user_id: user.id,
        custom_title: customTitle.trim() || null,
        custom_description: customDescription.trim() || null
      });

      if (error) {
        if (error.message.includes('already has a clone')) {
          throw new Error('You already have your own version of this quest!');
        }
        throw error;
      }

      // Invalidate relevant queries
      await queryClient.invalidateQueries({ queryKey: ['user-quests'] });
      await queryClient.invalidateQueries({ queryKey: ['quest-clone-stats'] });
      await queryClient.invalidateQueries({ queryKey: ['feed-quests'] });

      handleClose();
      
      // Navigate to the new quest
      router.push(`/quest/${data}`);
      
      // Show success message
      if (Platform.OS === 'web') {
        alert('Quest launched successfully! Ready to start your adventure?');
      } else {
        Alert.alert(
          'Quest Launched!',
          'Your quest has been created. Ready to start your adventure?',
          [{ text: 'Let\'s Go!' }]
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to launch quest');
    } finally {
      setLoading(false);
    }
  };

  if (!originalQuest) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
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
            <View style={styles.headerLeft}>
              <Rocket size={24} color={theme.colors.silver.primary} />
              <Text 
                style={[
                  styles.title,
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                Launch This Quest
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
            >
              <X size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView 
            style={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <Text 
              style={[
                styles.description,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              Ready to start your own version of "{originalQuest.title}"? 
              This will create a fresh quest in your name with the same details.
            </Text>

            <View 
              style={[
                styles.questPreview,
                { backgroundColor: theme.colors.background.secondary }
              ]}
            >
              <Text 
                style={[
                  styles.previewTitle,
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                {customTitle || originalQuest.title}
              </Text>
              <Text 
                style={[
                  styles.previewDescription,
                  { 
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.secondary 
                  }
                ]}
                numberOfLines={3}
              >
                {customDescription || originalQuest.description}
              </Text>
              
              <View style={styles.questMeta}>
                <View style={styles.metaItem}>
                  <Text 
                    style={[
                      styles.metaLabel,
                      { 
                        fontFamily: theme.fontFamily.regular,
                        color: theme.colors.text.tertiary 
                      }
                    ]}
                  >
                    Originally by
                  </Text>
                  <Text 
                    style={[
                      styles.metaValue,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.text.primary 
                      }
                    ]}
                  >
                    @{originalQuest.author?.username || originalQuest.author?.full_name || 'Unknown'}
                  </Text>
                </View>
              </View>
            </View>

            {!customizeMode ? (
              <TouchableOpacity
                style={[
                  styles.customizeButton,
                  { backgroundColor: theme.colors.background.secondary }
                ]}
                onPress={() => setCustomizeMode(true)}
              >
                <Edit3 size={20} color={theme.colors.text.primary} />
                <Text 
                  style={[
                    styles.customizeText,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  Customize title & description (optional)
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.customizeForm}>
                <Text 
                  style={[
                    styles.formLabel,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  Custom Title (optional)
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    { 
                      backgroundColor: theme.colors.background.secondary,
                      color: theme.colors.text.primary,
                      fontFamily: theme.fontFamily.regular,
                    }
                  ]}
                  placeholder={originalQuest.title}
                  placeholderTextColor={theme.colors.text.tertiary}
                  value={customTitle}
                  onChangeText={setCustomTitle}
                />

                <Text 
                  style={[
                    styles.formLabel,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  Custom Description (optional)
                </Text>
                <TextInput
                  style={[
                    styles.textArea,
                    { 
                      backgroundColor: theme.colors.background.secondary,
                      color: theme.colors.text.primary,
                      fontFamily: theme.fontFamily.regular,
                    }
                  ]}
                  placeholder={originalQuest.description}
                  placeholderTextColor={theme.colors.text.tertiary}
                  value={customDescription}
                  onChangeText={setCustomDescription}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />

                <TouchableOpacity
                  style={[
                    styles.cancelCustomize,
                    { backgroundColor: theme.colors.background.tertiary }
                  ]}
                  onPress={() => {
                    setCustomizeMode(false);
                    setCustomTitle('');
                    setCustomDescription('');
                  }}
                >
                  <Text 
                    style={[
                      styles.cancelText,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: theme.colors.text.secondary 
                      }
                    ]}
                  >
                    Use Original
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            <View 
              style={[
                styles.infoBox,
                { backgroundColor: 'rgba(147, 51, 234, 0.1)' }
              ]}
            >
              <Text 
                style={[
                  styles.infoText,
                  { 
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.secondary 
                  }
                ]}
              >
                💡 You'll start with a fresh quest log. The original creator will be credited, 
                and your progress will be tracked separately.
              </Text>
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
              title="Cancel"
              variant="outline"
              onPress={handleClose}
              style={styles.cancelButton}
            />
            <Button
              title="Launch Quest"
              onPress={handleLaunchQuest}
              loading={loading}
              style={styles.launchButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    ...Platform.select({
      web: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
      },
    }),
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
        height: '85%',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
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
  headerLeft: {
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
    padding: 16,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24,
  },
  questPreview: {
    padding: 16,
    borderRadius: 6,
    marginBottom: 16,
  },
  previewTitle: {
    fontSize: 20,
    marginBottom: 8,
  },
  previewDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  questMeta: {
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaLabel: {
    fontSize: 12,
  },
  metaValue: {
    fontSize: 12,
  },
  customizeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 6,
    gap: 12,
    marginBottom: 16,
  },
  customizeText: {
    fontSize: 16,
  },
  customizeForm: {
    gap: 12,
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  input: {
    height: 48,
    borderRadius: 6,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  textArea: {
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    minHeight: 100,
  },
  cancelCustomize: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
  },
  infoBox: {
    padding: 16,
    borderRadius: 6,
    marginBottom: 16,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
  },
  launchButton: {
    flex: 2,
  },
});