import React, { useCallback } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

interface AllBadgesModalProps {
  visible: boolean;
  onClose: () => void;
  badges: any[];
  earnedBadgeIds: Set<string>;
  onSelectBadge: (badge: any) => void;
}

const AllBadgesModal = ({ 
  visible, 
  onClose, 
  badges, 
  earnedBadgeIds,
  onSelectBadge
}: AllBadgesModalProps) => {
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

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View 
          style={[styles.modalContainer, { 
            backgroundColor: theme.colors.background.primary 
          }]}
        >
          <View style={styles.modalHeader}>
            <Text 
              style={[styles.modalTitle, { 
                fontFamily: theme.fontFamily.titleBold, 
                color: theme.colors.text.primary 
              }]}
            >
              All Badges
            </Text>
            <TouchableOpacity 
              onPress={onClose}
              style={styles.closeButton}
            >
              <Text style={{ color: theme.colors.text.primary, fontSize: 16 }}>
                ✕
              </Text>
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={badges}
            numColumns={3}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const isEarned = earnedBadgeIds.has(item.id);
              return (
                <TouchableOpacity 
                  style={styles.allBadgesItem} 
                  onPress={() => onSelectBadge(item)}
                >
                  <View 
                    style={[styles.badgeIconContainer, { 
                      backgroundColor: isEarned 
                        ? 'rgba(147, 51, 234, 0.1)' 
                        : theme.colors.background.secondary,
                      opacity: isEarned ? 1 : 0.5
                    }]}
                  >
                    <Text 
                      style={[styles.badgeEmoji, { 
                        opacity: isEarned ? 1 : 0.5 
                      }]}
                    >
                      {item.icon_emoji || '🏆'}
                    </Text>
                  </View>
                  <Text 
                    style={[styles.badgeName, { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary, 
                      opacity: isEarned ? 1 : 0.5
                    }]}
                  >
                    {item.name}
                  </Text>
                  <Text 
                    style={[styles.badgeRarity, {
                      fontFamily: theme.fontFamily.regular,
                      color: getRarityColor(item.rarity),
                      opacity: isEarned ? 1 : 0.5
                    }]}
                  >
                    {item.rarity}
                  </Text>
                </TouchableOpacity>
              );
            }}
            contentContainerStyle={styles.allBadgesContainer}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>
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
  modalContainer: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 6,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 5,
  },
  allBadgesContainer: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  allBadgesItem: {
    width: '33%',
    padding: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  badgeIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  badgeEmoji: {
    fontSize: 30,
  },
  badgeName: {
    fontSize: 12,
    marginBottom: 4,
    textAlign: 'center',
  },
  badgeRarity: {
    fontSize: 10,
    textAlign: 'center',
  },
});

export default AllBadgesModal;
