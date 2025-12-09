import React, { ReactNode, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Pressable } from 'react-native';

interface MenuItem {
  title: string;
  icon?: ReactNode;
  onPress: () => void;
}

interface MenuProps {
  trigger: ReactNode;
  items: MenuItem[];
}

import { useTheme } from '@/context/ThemeContext';

export const Menu = ({ trigger, items }: MenuProps) => {
  const theme = useTheme();
  const [visible, setVisible] = useState(false);

  const openMenu = () => setVisible(true);
  const closeMenu = () => setVisible(false);

  const handleItemPress = (onPress: () => void) => {
    closeMenu();
    onPress();
  };

  return (
    <>
      <TouchableOpacity onPress={openMenu}>
        {trigger}
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent={true}
        animationType="fade"
        onRequestClose={closeMenu}
      >
        <Pressable style={styles.overlay} onPress={closeMenu}>
          <View style={[styles.menuContainer, theme.shadows.modal, { backgroundColor: theme.colors.background.primary }]}>
            {items.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.menuItem}
                onPress={() => handleItemPress(item.onPress)}
              >
                {item.icon && <View style={styles.icon}>{item.icon}</View>}
                <Text style={styles.menuText}>{item.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContainer: {
    borderRadius: 8,
    overflow: 'hidden',
    minWidth: 150,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#eee',
  },
  icon: {
    marginRight: 12,
  },
  menuText: {
    fontSize: 14,
  },
});
