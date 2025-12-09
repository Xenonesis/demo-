import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

interface OnboardingOptionProps {
  title: string;
  selected?: boolean;
  onPress: () => void;
  style?: ViewStyle;
}

export default function OnboardingOption({
  title,
  selected = false,
  onPress,
  style,
}: OnboardingOptionProps) {
  const theme = useTheme();
  
  return (
    <TouchableOpacity
      style={[
        styles.option,
        {
          backgroundColor: selected ? theme.colors.silver.primary : theme.colors.background.secondary,
          borderColor: selected ? theme.colors.silver.light : 'transparent',
        },
        style,
      ]}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <Text
        style={[
          styles.text,
          {
            color: selected ? theme.colors.background.primary : theme.colors.text.secondary,
            fontFamily: theme.fontFamily.medium,
            fontWeight: selected ? '600' : '400',
          },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  option: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
    borderWidth: 1.5,
  },
  text: {
    fontSize: 17,
    letterSpacing: 0.3,
  },
});