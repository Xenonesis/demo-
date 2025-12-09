import React, { useCallback } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

interface BadgeDetailModalProps {
  visible: boolean;
  onClose: () => void;
  badge: any;
  isEarned: boolean;
}

const BadgeDetailModal = ({ visible, onClose, badge, isEarned }: BadgeDetailModalProps) => {
  const theme = useTheme();

  // Helper function to get color based on badge rarity
  const getRarityColor = useCallback((rarity: string) => {
    switch (rarity.toLowerCase()) {
      case 'common': return theme.colors.text.tertiary;
      case 'uncommon': return '#4ade80'; // Green
      case 'rare': return '#60a5fa'; // Blue
      case 'epic': return '#D3D3D3'; // Purple
      case 'legendary': return '#f59e0b'; // Orange
      case 'mythic': return '#f43f5e'; // Red
      default: return theme.colors.text.tertiary;
    }
  }, [theme]);
  
  if (!badge) return null;
  
  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View 
          style={[styles.badgeDetailContainer, { 
            backgroundColor: theme.colors.background.primary 
          }]}
        >
          <View style={styles.badgeDetailContent}>
            <View style={[styles.largeBadgeIconContainer, { 
              backgroundColor: 'rgba(147, 51, 234, 0.1)'
            }]}>
              <Text style={styles.largeBadgeEmoji}>
                {badge.icon_emoji || '🏆'}
              </Text>
            </View>
            
            <Text style={[styles.badgeDetailName, { 
              fontFamily: theme.fontFamily.titleBold,
              color: theme.colors.text.primary 
            }]}>
              {badge.name}
            </Text>
            
            <Text style={[styles.badgeDetailRarity, { 
              fontFamily: theme.fontFamily.medium,
              color: getRarityColor(badge.rarity)
            }]}>
              {badge.rarity}
            </Text>
            
            <Text style={[styles.badgeDetailDescription, { 
              fontFamily: theme.fontFamily.regular,
              color: theme.colors.text.secondary 
            }]}>
              {badge.description}
            </Text>
            
            {isEarned ? (
              <View style={styles.earnedStatus}>
                <Text style={[styles.earnedStatusText, { 
                  color: theme.colors.accent.success,
                  fontFamily: theme.fontFamily.medium 
                }]}>
                  Earned
                </Text>
              </View>
            ) : (
              <View style={styles.earnedStatus}>
                <Text style={[styles.earnedStatusText, { 
                  color: theme.colors.text.tertiary,
                  fontFamily: theme.fontFamily.medium 
                }]}>
                  Not Earned Yet
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 20
  },
  badgeDetailContainer: {
    width: '80%',
    padding: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  badgeDetailContent: {
    alignItems: 'center',
    width: '100%',
  },
  largeBadgeIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  largeBadgeEmoji: {
    fontSize: 40,
  },
  badgeDetailName: {
    fontSize: 20,
    marginBottom: 8,
    textAlign: 'center',
  },
  badgeDetailRarity: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  badgeDetailDescription: {
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  earnedStatus: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  earnedStatusText: {
    fontSize: 14,
  },
});

export default BadgeDetailModal;
