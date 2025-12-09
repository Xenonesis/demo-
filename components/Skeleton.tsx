import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle, DimensionValue } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '@/context/ThemeContext';

interface SkeletonProps {
  width?: DimensionValue;
  height?: DimensionValue;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ 
  width = '100%', 
  height = 20, 
  borderRadius = 4,
  style 
}: SkeletonProps) {
  const theme = useTheme();
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, {
        duration: 1500,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      shimmer.value,
      [0, 0.5, 1],
      [0.3, 0.6, 0.3]
    );

    return {
      opacity,
    };
  });

  return (
    <View
      style={[
        styles.container,
        {
          width,
          height,
          borderRadius,
          backgroundColor: theme.colors.background.tertiary,
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          styles.shimmer,
          {
            backgroundColor: theme.colors.background.secondary,
          },
          animatedStyle,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  shimmer: {
    width: '100%',
    height: '100%',
  },
});

// Pre-built skeleton components for common use cases
interface SkeletonCardProps {
  style?: ViewStyle;
}

export function SkeletonQuestCard({ style }: SkeletonCardProps) {
  const theme = useTheme();
  
  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.background.secondary,
          borderRadius: 12,
          padding: 16,
          marginVertical: 8,
        },
        style,
      ]}
    >
      {/* Image skeleton */}
      <Skeleton width="100%" height={200} borderRadius={8} style={{ marginBottom: 12 }} />
      
      {/* Title skeleton */}
      <Skeleton width="80%" height={24} style={{ marginBottom: 8 }} />
      
      {/* Description lines */}
      <Skeleton width="100%" height={16} style={{ marginBottom: 6 }} />
      <Skeleton width="90%" height={16} style={{ marginBottom: 12 }} />
      
      {/* Stats row */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
        <Skeleton width={80} height={20} />
        <Skeleton width={80} height={20} />
        <Skeleton width={80} height={20} />
      </View>
    </View>
  );
}

export function SkeletonLoreLogCard({ style }: SkeletonCardProps) {
  const theme = useTheme();
  
  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.background.secondary,
          borderRadius: 8,
          padding: 16,
          marginVertical: 8,
        },
        style,
      ]}
    >
      {/* Header with avatar and name */}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <Skeleton width={40} height={40} borderRadius={20} style={{ marginRight: 12 }} />
        <View style={{ flex: 1 }}>
          <Skeleton width="40%" height={16} style={{ marginBottom: 4 }} />
          <Skeleton width="30%" height={12} />
        </View>
      </View>
      
      {/* Content lines */}
      <Skeleton width="100%" height={14} style={{ marginBottom: 6 }} />
      <Skeleton width="95%" height={14} style={{ marginBottom: 6 }} />
      <Skeleton width="85%" height={14} style={{ marginBottom: 12 }} />
      
      {/* Action buttons */}
      <View style={{ flexDirection: 'row', marginTop: 12, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.background.tertiary }}>
        <Skeleton width={60} height={24} style={{ marginRight: 16 }} />
        <Skeleton width={60} height={24} />
      </View>
    </View>
  );
}

export function SkeletonUserProfile({ style }: SkeletonCardProps) {
  const theme = useTheme();
  
  return (
    <View
      style={[
        {
          padding: 16,
        },
        style,
      ]}
    >
      {/* Avatar */}
      <View style={{ alignItems: 'center', marginBottom: 16 }}>
        <Skeleton width={120} height={120} borderRadius={60} style={{ marginBottom: 12 }} />
        <Skeleton width={150} height={24} style={{ marginBottom: 8 }} />
        <Skeleton width={100} height={16} />
      </View>
      
      {/* Stats row */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginVertical: 24 }}>
        <View style={{ alignItems: 'center' }}>
          <Skeleton width={60} height={32} style={{ marginBottom: 4 }} />
          <Skeleton width={80} height={14} />
        </View>
        <View style={{ alignItems: 'center' }}>
          <Skeleton width={60} height={32} style={{ marginBottom: 4 }} />
          <Skeleton width={80} height={14} />
        </View>
        <View style={{ alignItems: 'center' }}>
          <Skeleton width={60} height={32} style={{ marginBottom: 4 }} />
          <Skeleton width={80} height={14} />
        </View>
      </View>
      
      {/* Bio */}
      <Skeleton width="100%" height={16} style={{ marginBottom: 6 }} />
      <Skeleton width="90%" height={16} style={{ marginBottom: 6 }} />
      <Skeleton width="70%" height={16} />
    </View>
  );
}

export function SkeletonCommentItem({ style }: SkeletonCardProps) {
  const theme = useTheme();
  
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          padding: 12,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: theme.colors.background.tertiary,
        },
        style,
      ]}
    >
      <Skeleton width={32} height={32} borderRadius={16} style={{ marginRight: 12 }} />
      <View style={{ flex: 1 }}>
        <Skeleton width="30%" height={14} style={{ marginBottom: 6 }} />
        <Skeleton width="100%" height={12} style={{ marginBottom: 4 }} />
        <Skeleton width="80%" height={12} />
      </View>
    </View>
  );
}

export function SkeletonList({ 
  count = 3, 
  ItemSkeleton = SkeletonQuestCard 
}: { 
  count?: number; 
  ItemSkeleton?: React.ComponentType<SkeletonCardProps>;
}) {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <ItemSkeleton key={index} />
      ))}
    </>
  );
}
