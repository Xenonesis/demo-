// components/ReactionPicker.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  FadeIn,
  FadeOut,
  SlideInDown,
} from 'react-native-reanimated';
import { useTheme } from '@/context/ThemeContext';

interface Reaction {
  emoji: string;
  label: string;
  count: number;
}

interface ReactionPickerProps {
  reactions: Reaction[];
  userReaction?: string;
  onReact: (emoji: string) => void;
  onLongPress?: () => void;
}

const AVAILABLE_REACTIONS = [
  { emoji: '❤️', label: 'Love' },
  { emoji: '🔥', label: 'Fire' },
  { emoji: '👏', label: 'Clap' },
  { emoji: '😮', label: 'Wow' },
  { emoji: '😢', label: 'Sad' },
  { emoji: '😂', label: 'Haha' },
  { emoji: '🎯', label: 'Target' },
  { emoji: '💪', label: 'Strong' },
];

export default function ReactionPicker({
  reactions,
  userReaction,
  onReact,
  onLongPress,
}: ReactionPickerProps) {
  const theme = useTheme();
  const [showPicker, setShowPicker] = useState(false);
  const scale = useSharedValue(1);

  const handlePress = () => {
    if (userReaction) {
      // Remove reaction
      onReact('');
    } else {
      // Quick react with heart
      scale.value = withSequence(
        withSpring(1.3, { damping: 10 }),
        withSpring(1, { damping: 15 })
      );
      onReact('❤️');
    }
  };

  const handleLongPress = () => {
    setShowPicker(true);
    onLongPress?.();
  };

  const handleSelectReaction = (emoji: string) => {
    scale.value = withSequence(
      withSpring(1.3, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );
    onReact(emoji);
    setShowPicker(false);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // Get total reaction count
  const totalCount = reactions.reduce((sum, r) => sum + r.count, 0);

  // Get top 3 reactions to display
  const topReactions = [...reactions]
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  return (
    <>
      <Animated.View style={animatedStyle}>
        <TouchableOpacity
          style={styles.container}
          onPress={handlePress}
          onLongPress={handleLongPress}
          delayLongPress={300}
          activeOpacity={0.7}
        >
          {topReactions.length > 0 ? (
            <View style={styles.reactionsDisplay}>
              <View style={styles.emojiStack}>
                {topReactions.map((reaction, index) => (
                  <View
                    key={reaction.emoji}
                    style={[
                      styles.emojiContainer,
                      { 
                        marginLeft: index > 0 ? -6 : 0,
                        zIndex: topReactions.length - index,
                        backgroundColor: theme.colors.background.tertiary,
                      },
                    ]}
                  >
                    <Text style={styles.emoji}>{reaction.emoji}</Text>
                  </View>
                ))}
              </View>
              {totalCount > 0 && (
                <Text
                  style={[
                    styles.count,
                    {
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.secondary,
                    },
                  ]}
                >
                  {totalCount}
                </Text>
              )}
            </View>
          ) : (
            <View style={styles.addReaction}>
              <Text style={styles.addEmoji}>😊</Text>
              <Text
                style={[
                  styles.addText,
                  {
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.tertiary,
                  },
                ]}
              >
                React
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>

      {/* Reaction Picker Modal */}
      <Modal
        visible={showPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPicker(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowPicker(false)}
        >
          <Animated.View
            entering={SlideInDown.springify().damping(15)}
            style={[
              styles.pickerContainer,
              { backgroundColor: theme.colors.background.secondary },
            ]}
          >
            <View style={styles.pickerHeader}>
              <Text
                style={[
                  styles.pickerTitle,
                  {
                    fontFamily: theme.fontFamily.bold,
                    color: theme.colors.text.primary,
                  },
                ]}
              >
                React
              </Text>
            </View>
            <View style={styles.reactionsGrid}>
              {AVAILABLE_REACTIONS.map((reaction) => (
                <TouchableOpacity
                  key={reaction.emoji}
                  style={[
                    styles.reactionOption,
                    userReaction === reaction.emoji && {
                      backgroundColor: theme.colors.background.tertiary,
                    },
                  ]}
                  onPress={() => handleSelectReaction(reaction.emoji)}
                >
                  <Text style={styles.reactionEmoji}>{reaction.emoji}</Text>
                  <Text
                    style={[
                      styles.reactionLabel,
                      {
                        fontFamily: theme.fontFamily.regular,
                        color: theme.colors.text.tertiary,
                      },
                    ]}
                  >
                    {reaction.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reactionsDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  emojiStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emojiContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#1A1A1A',
  },
  emoji: {
    fontSize: 12,
  },
  count: {
    fontSize: 14,
  },
  addReaction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    opacity: 0.6,
  },
  addEmoji: {
    fontSize: 18,
  },
  addText: {
    fontSize: 13,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  pickerContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
  },
  pickerHeader: {
    padding: 16,
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  pickerTitle: {
    fontSize: 16,
  },
  reactionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 8,
  },
  reactionOption: {
    width: '22%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    padding: 8,
  },
  reactionEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  reactionLabel: {
    fontSize: 10,
  },
});
