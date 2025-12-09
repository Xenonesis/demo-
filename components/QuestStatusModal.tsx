import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity, 
  Platform,
  Alert
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { useQueryClient } from '@tanstack/react-query';
import { X, CircleCheck as CheckCircle, Circle as XCircle, RotateCcw, Trophy } from 'lucide-react-native';
import Button from './Button';

interface QuestStatusModalProps {
  visible: boolean;
  onClose: () => void;
  quest: any;
  onUpdate: () => void;
}

const statusOptions = [
  {
    value: 'on_quest',
    label: 'Active Quest',
    description: 'Currently working on this quest',
    icon: RotateCcw,
    color: '#3B82F6'
  },
  {
    value: 'completed',
    label: 'Completed',
    description: 'Successfully finished this quest',
    icon: Trophy,
    color: '#22C55E'
  },
  {
    value: 'abandoned',
    label: 'Abandoned',
    description: 'Gave up on this quest',
    icon: XCircle,
    color: '#EF4444'
  }
];

export default function QuestStatusModal({ 
  visible, 
  onClose,
  quest,
  onUpdate
}: QuestStatusModalProps) {
  const theme = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState(quest?.status || 'on_quest');

  const handleClose = () => {
    setError(null);
    setSelectedStatus(quest?.status || 'on_quest');
    onClose();
  };

  const handleUpdateStatus = async () => {
    if (!quest || !user) return;

    try {
      setLoading(true);
      setError(null);

      const { error: updateError } = await supabase
        .from('quests')
        .update({
          status: selectedStatus,
          updated_at: new Date().toISOString(),
          last_update_at: new Date().toISOString()
        })
        .eq('id', quest.id)
        .eq('author_id', user.id); // Ensure only quest owner can update

      if (updateError) throw updateError;

      // Invalidate relevant queries
      await queryClient.invalidateQueries({ queryKey: ['quest', quest.id] });
      await queryClient.invalidateQueries({ queryKey: ['user-quests'] });
      await queryClient.invalidateQueries({ queryKey: ['active-quest'] });
      await queryClient.invalidateQueries({ queryKey: ['feed-quests'] });

      onUpdate();
      handleClose();

      // Show success message
      if (Platform.OS === 'web') {
        console.log('Quest status updated successfully');
      } else {
        Alert.alert('Success', 'Quest status updated successfully');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update quest status');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const option = statusOptions.find(opt => opt.value === status);
    return option?.color || theme.colors.text.tertiary;
  };

  const getCurrentStatusOption = () => {
    return statusOptions.find(opt => opt.value === selectedStatus);
  };

  if (!quest) return null;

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
            <Text 
              style={[
                styles.title,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Update Quest Status
            </Text>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
            >
              <X size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <Text 
              style={[
                styles.questTitle,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
              numberOfLines={2}
            >
              {quest.title}
            </Text>

            <Text 
              style={[
                styles.description,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              Choose the current status of your quest
            </Text>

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

            <View style={styles.statusOptions}>
              {statusOptions.map((option) => {
                const IconComponent = option.icon;
                const isSelected = selectedStatus === option.value;
                
                return (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.statusOption,
                      {
                        backgroundColor: isSelected 
                          ? theme.colors.background.secondary
                          : theme.colors.background.tertiary,
                        borderColor: isSelected 
                          ? option.color
                          : 'transparent',
                      }
                    ]}
                    onPress={() => setSelectedStatus(option.value)}
                  >
                    <View style={styles.statusHeader}>
                      <IconComponent 
                        size={24} 
                        color={isSelected ? option.color : theme.colors.text.tertiary} 
                      />
                      <Text 
                        style={[
                          styles.statusLabel,
                          { 
                            fontFamily: theme.fontFamily.medium,
                            color: isSelected ? theme.colors.text.primary : theme.colors.text.secondary
                          }
                        ]}
                      >
                        {option.label}
                      </Text>
                    </View>
                    <Text 
                      style={[
                        styles.statusDescription,
                        { 
                          fontFamily: theme.fontFamily.regular,
                          color: theme.colors.text.tertiary
                        }
                      ]}
                    >
                      {option.description}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View 
              style={[
                styles.currentStatus,
                { backgroundColor: theme.colors.background.secondary }
              ]}
            >
              <Text 
                style={[
                  styles.currentStatusLabel,
                  { 
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.text.secondary 
                  }
                ]}
              >
                Current Status:
              </Text>
              <View style={styles.currentStatusValue}>
                {getCurrentStatusOption() && (
                  <>
                    {(() => {
                      const CurrentIcon = getCurrentStatusOption()!.icon;
                      return (
                        <CurrentIcon 
                          size={16} 
                          color={getStatusColor(quest.status)} 
                        />
                      );
                    })()}
                    <Text 
                      style={[
                        styles.currentStatusText,
                        { 
                          fontFamily: theme.fontFamily.medium,
                          color: theme.colors.text.primary 
                        }
                      ]}
                    >
                      {getCurrentStatusOption()?.label}
                    </Text>
                  </>
                )}
              </View>
            </View>
          </View>

          <View style={styles.footer}>
            <Button
              title="Cancel"
              variant="outline"
              onPress={handleClose}
              style={styles.cancelButton}
            />
            <Button
              title="Update Status"
              onPress={handleUpdateStatus}
              loading={loading}
              disabled={selectedStatus === quest.status}
              style={styles.updateButton}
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
  modal: {
    width: '100%',
    ...Platform.select({
      web: {
        maxWidth: 500,
        maxHeight: '90%',
        borderRadius: 8,
      },
      default: {
        height: '80%',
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
  title: {
    fontSize: 20,
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  questTitle: {
    fontSize: 18,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    marginBottom: 24,
    lineHeight: 20,
  },
  errorText: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  statusOptions: {
    gap: 12,
    marginBottom: 24,
  },
  statusOption: {
    padding: 16,
    borderRadius: 6,
    borderWidth: 2,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 12,
  },
  statusLabel: {
    fontSize: 16,
  },
  statusDescription: {
    fontSize: 14,
    lineHeight: 18,
    marginLeft: 36,
  },
  currentStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 8,
  },
  currentStatusLabel: {
    fontSize: 14,
  },
  currentStatusValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  currentStatusText: {
    fontSize: 14,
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
  updateButton: {
    flex: 2,
  },
});