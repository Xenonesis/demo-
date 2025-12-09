import React, { ReactNode } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/ThemeContext';

interface SafeAreaWrapperProps {
  children: ReactNode;
  style?: any;
}

export default function SafeAreaWrapper({ children, style }: SafeAreaWrapperProps) {
  const theme = useTheme();

  // On web, we don't need SafeAreaView, so just use a regular View
  if (Platform.OS === 'web') {
    return (
      <View 
        style={[
          styles.container, 
          { backgroundColor: theme.colors.background.primary },
          style
        ]}
      >
        {children}
      </View>
    );
  }

  // On native platforms, use SafeAreaView
  return (
    <SafeAreaView 
      style={[
        styles.container, 
        { backgroundColor: theme.colors.background.primary },
        style
      ]}
      edges={['top', 'left', 'right']}
    >
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});