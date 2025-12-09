// components/EnhancedTabBar.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import {
  House as Home,
  Bookmark,
  Lightbulb,
  User,
  Plus,
} from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TAB_WIDTH = (SCREEN_WIDTH - 80) / 4; // Account for center button

interface TabItem {
  name: string;
  label: string;
  icon: React.ComponentType<any>;
}

interface EnhancedTabBarProps {
  state: any;
  descriptors: any;
  navigation: any;
  onCenterPress?: () => void;
}

const tabs: TabItem[] = [
  { name: 'index', label: 'Home', icon: Home },
  { name: 'bucket-list', label: 'Saved', icon: Bookmark },
  { name: 'quests', label: 'Quests', icon: Lightbulb },
  { name: 'profile', label: 'Profile', icon: User },
];

export default function EnhancedTabBar({
  state,
  descriptors,
  navigation,
  onCenterPress,
}: EnhancedTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom || 8 }]}>
      {Platform.OS === 'ios' ? (
        <BlurView intensity={80} tint="dark" style={styles.blurContainer}>
          <TabBarContent
            state={state}
            descriptors={descriptors}
            navigation={navigation}
            onCenterPress={onCenterPress}
            theme={theme}
          />
        </BlurView>
      ) : (
        <View style={[styles.androidContainer, { backgroundColor: theme.colors.background.primary }]}>
          <TabBarContent
            state={state}
            descriptors={descriptors}
            navigation={navigation}
            onCenterPress={onCenterPress}
            theme={theme}
          />
        </View>
      )}
    </View>
  );
}

function TabBarContent({
  state,
  descriptors,
  navigation,
  onCenterPress,
  theme,
}: any) {
  return (
    <View style={styles.tabsContainer}>
      {tabs.slice(0, 2).map((tab, index) => (
        <TabButton
          key={tab.name}
          tab={tab}
          isActive={state.index === index}
          onPress={() => {
            const route = state.routes[index];
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          }}
          theme={theme}
        />
      ))}

      {/* Center FAB Button */}
      <TouchableOpacity
        style={[styles.centerButton, { backgroundColor: theme.colors.silver.primary }]}
        onPress={onCenterPress}
        activeOpacity={0.9}
      >
        <Plus size={24} color={theme.colors.background.primary} strokeWidth={2.5} />
      </TouchableOpacity>

      {tabs.slice(2).map((tab, index) => (
        <TabButton
          key={tab.name}
          tab={tab}
          isActive={state.index === index + 2}
          onPress={() => {
            const route = state.routes[index + 2];
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          }}
          theme={theme}
        />
      ))}
    </View>
  );
}

function TabButton({
  tab,
  isActive,
  onPress,
  theme,
}: {
  tab: TabItem;
  isActive: boolean;
  onPress: () => void;
  theme: any;
}) {
  const scale = useSharedValue(1);
  const IconComponent = tab.icon;

  const handlePressIn = () => {
    scale.value = withSpring(0.9, { damping: 15 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15 });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: withSpring(isActive ? 1.1 : 1, { damping: 15 }) },
      { translateY: withSpring(isActive ? -2 : 0, { damping: 15 }) },
    ],
  }));

  return (
    <TouchableOpacity
      style={styles.tabButton}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
    >
      <Animated.View style={[styles.tabContent, animatedStyle]}>
        <Animated.View style={iconAnimatedStyle}>
          <IconComponent
            size={24}
            color={isActive ? theme.colors.silver.primary : theme.colors.text.muted}
            strokeWidth={isActive ? 2 : 1.5}
          />
        </Animated.View>
        <Text
          style={[
            styles.tabLabel,
            {
              fontFamily: theme.fontFamily.medium,
              color: isActive ? theme.colors.silver.primary : theme.colors.text.muted,
            },
          ]}
        >
          {tab.label}
        </Text>
        {isActive && (
          <View style={[styles.activeIndicator, { backgroundColor: theme.colors.silver.primary }]} />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  blurContainer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  androidContainer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  tabsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  tabContent: {
    alignItems: 'center',
    position: 'relative',
  },
  tabLabel: {
    fontSize: 10,
    marginTop: 4,
    letterSpacing: 0.3,
  },
  activeIndicator: {
    position: 'absolute',
    bottom: -8,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  centerButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
