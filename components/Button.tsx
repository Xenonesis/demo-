import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export default function Button({
  title,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  style,
  textStyle,
  ...props
}: ButtonProps) {
  const theme = useTheme();
  
  const getBackgroundColor = () => {
    if (disabled) return theme.colors.background.tertiary;
    
    switch (variant) {
      case 'primary':
        return theme.colors.silver.primary;
      case 'secondary':
        return theme.colors.background.elevated;
      case 'outline':
        return 'transparent';
      default:
        return theme.colors.silver.primary;
    }
  };
  
  const getBorderColor = () => {
    if (disabled) return theme.colors.border.primary;
    
    switch (variant) {
      case 'outline':
        return theme.colors.silver.primary;
      default:
        return 'transparent';
    }
  };
  
  const getTextColor = () => {
    if (disabled) return theme.colors.text.muted;
    
    switch (variant) {
      case 'primary':
        return theme.colors.background.primary;
      case 'secondary':
        return theme.colors.text.primary;
      case 'outline':
        return theme.colors.silver.primary;
      default:
        return theme.colors.background.primary;
    }
  };
  
  const getPadding = () => {
    switch (size) {
      case 'small':
        return { paddingVertical: 8, paddingHorizontal: 16 };
      case 'medium':
        return { paddingVertical: 12, paddingHorizontal: 24 };
      case 'large':
        return { paddingVertical: 16, paddingHorizontal: 32 };
      default:
        return { paddingVertical: 12, paddingHorizontal: 24 };
    }
  };
  
  const buttonStyles = {
    backgroundColor: getBackgroundColor(),
    borderColor: getBorderColor(),
    ...getPadding(),
  };
  
  return (
    <TouchableOpacity
      style={[
        styles.button,
        buttonStyles,
        variant === 'outline' && styles.outlineButton,
        disabled && styles.disabledButton,
        style,
      ]}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <Text
          style={[
            styles.text,
            { color: getTextColor(), fontFamily: theme.fontFamily.medium },
            size === 'small' && { fontSize: 14 },
            size === 'small' && variant === 'outline' && { fontSize: 12 },
            size === 'large' && { fontSize: 18 },
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderWidth: 0,
  },
  outlineButton: {
    borderWidth: 1.5,
  },
  disabledButton: {
    opacity: 0.5,
  },
  text: {
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});