// components/EnhancedFAB.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Platform,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Plus,
  X,
  Map,
  Camera,
  Sparkles,
  FileText,
  Compass,
} from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';

interface FABAction {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  color: string;
  onPress: () => void;
}

interface EnhancedFABProps {
  onCreateQuest?: () => void;
  onAddLoreLog?: () => void;
  onAIGenerate?: () => void;
  onTakePhoto?: () => void;
  onExplore?: () => void;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export default function EnhancedFAB({
  onCreateQuest,
  onAddLoreLog,
  onAIGenerate,
  onTakePhoto,
  onExplore,
}: EnhancedFABProps) {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const animation = useSharedValue(0);
  const rotation = useSharedValue(0);

  const actions: FABAction[] = [
    {
      id: 'quest',
      label: 'New Quest',
      icon: Map,
      color: '#667eea',
      onPress: onCreateQuest || (() => {}),
    },
    {
      id: 'lore',
      label: 'Add Update',
      icon: FileText,
      color: '#f093fb',
      onPress: onAddLoreLog || (() => {}),
    },
    {
      id: 'ai',
      label: 'AI Generate',
      icon: Sparkles,
      color: '#4facfe',
      onPress: onAIGenerate || (() => {}),
    },
    {
      id: 'photo',
      label: 'Take Photo',
      icon: Camera,
      color: '#fa709a',
      onPress: onTakePhoto || (() => {}),
    },
    {
      id: 'explore',
      label: 'Explore',
      icon: Compass,
      color: '#a8edea',
      onPress: onExplore || (() => {}),
    },
  ];

  const toggleMenu = () => {
    const toValue = isOpen ? 0 : 1;
    animation.value = withSpring(toValue, { damping: 15, stiffness: 150 });
    rotation.value = withSpring(isOpen ? 0 : 45, { damping: 15 });
    setIsOpen(!isOpen);
  };

  const handleActionPress = (action: FABAction) => {
    toggleMenu();
    setTimeout(() => action.onPress(), 200);
  };

  const mainButtonStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: animation.value * 0.5,
    pointerEvents: animation.value > 0 ? 'auto' : 'none',
  }));

  const menuStyle = useAnimatedStyle(() => ({
    opacity: animation.value,
    transform: [
      { scale: interpolate(animation.value, [0, 1], [0.8, 1], Extrapolation.CLAMP) },
      { translateY: interpolate(animation.value, [0, 1], [20, 0], Extrapolation.CLAMP) },
    ],
  }));

  return (
    <>
      {/* Overlay */}
      <Animated.View style={[styles.overlay, overlayStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={toggleMenu} />
      </Animated.View>

      {/* Action Menu */}
      <Animated.View style={[styles.menuContainer, menuStyle]}>
        {actions.map((action, index) => {
          const IconComponent = action.icon;
          const itemStyle = useAnimatedStyle(() => ({
            opacity: animation.value,
            transform: [
              {
                translateY: interpolate(
                  animation.value,
                  [0, 1],
                  [20 * (actions.length - index), 0],
                  Extrapolation.CLAMP
                ),
              },
              {
                scale: interpolate(animation.value, [0, 1], [0.5, 1], Extrapolation.CLAMP),
              },
            ],
          }));

          return (
            <Animated.View key={action.id} style={[styles.actionItem, itemStyle]}>
              <TouchableOpacity
                style={styles.actionRow}
                onPress={() => handleActionPress(action)}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.actionLabel,
                    { backgroundColor: theme.colors.background.secondary },
                  ]}
                >
                  <Text
                    style={[
                      styles.actionLabelText,
                      { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary },
                    ]}
                  >
                    {action.label}
                  </Text>
                </View>
                <View style={[styles.actionButton, { backgroundColor: action.color }]}>
                  <IconComponent size={20} color="#fff" />
                </View>
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </Animated.View>

      {/* Main FAB */}
      <AnimatedTouchable
        style={[
          styles.mainButton,
          theme.shadows.fab,
          { backgroundColor: theme.colors.silver.primary },
          Platform.select({ web: { cursor: 'pointer' } }),
        ]}
        onPress={toggleMenu}
        activeOpacity={0.9}
      >
        <Animated.View style={mainButtonStyle}>
          {isOpen ? (
            <X size={24} color={theme.colors.background.primary} strokeWidth={2.5} />
          ) : (
            <Plus size={24} color={theme.colors.background.primary} strokeWidth={2.5} />
          )}
        </Animated.View>
      </AnimatedTouchable>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
    zIndex: 998,
  },
  menuContainer: {
    position: 'absolute',
    bottom: 120,
    right: 16,
    alignItems: 'flex-end',
    zIndex: 999,
  },
  actionItem: {
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionLabel: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  actionLabelText: {
    fontSize: 14,
  },
  actionButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  mainButton: {
    position: 'absolute',
    bottom: 55,
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
});
