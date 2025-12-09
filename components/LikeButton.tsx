// components/LikeButton.tsx
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Heart } from 'lucide-react-native';

interface LikeButtonProps {
  count: number;
  isLiked: boolean;
  onPress: () => void;
  isLoading?: boolean;
  size?: number;
  color?: string;
  activeColor?: string;
}

export const LikeButton = ({
  count,
  isLiked,
  onPress,
  isLoading = false,
  size = 20,
  color = '#888',
  activeColor = '#E53935'
}: LikeButtonProps) => {
  return (
    <TouchableOpacity 
      style={styles.container}
      onPress={onPress}
      disabled={isLoading}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={color} />
      ) : (
        <Heart 
          size={size} 
          color={isLiked ? activeColor : color}
          fill={isLiked ? activeColor : 'transparent'}
        />
      )}
      <Text style={[styles.count, isLiked && { color: activeColor }]}>{count}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  count: {
    marginLeft: 4,
    fontSize: 14,
    color: '#555',
  },
});