import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { shadows as shadowUtils } from '@/utils/shadowStyles';

export type ThemeMode = 'dark' | 'light' | 'system';

// Silver colors for dark theme
const darkSilverColors = {
  primary: '#C0C0C0',
  light: '#D4D4D4',
  dark: '#A8A8A8',
  muted: '#909090',
};

// Silver colors for light theme (darker for better contrast on white)
const lightSilverColors = {
  primary: '#6B6B6B',
  light: '#808080',
  dark: '#555555',
  muted: '#777777',
};

const darkTheme = {
  colors: {
    background: {
      primary: '#0C0C0C',
      secondary: '#1A1A1A',
      tertiary: '#2D2D2D',
      elevated: '#1F1F1F',
    },
    silver: darkSilverColors,
    purple: { primary: darkSilverColors.primary, light: darkSilverColors.light, dark: darkSilverColors.dark },
    text: {
      primary: '#C0C0C0',
      secondary: '#A8A8A8',
      tertiary: '#909090',
      muted: '#707070',
    },
    accent: { success: '#10B981', warning: '#F59E0B', error: '#DC2626', info: '#3B82F6' },
    border: { primary: '#2D2D2D', secondary: '#3D3D3D', focus: darkSilverColors.primary },
    card: { safe: 'rgba(16, 185, 129, 0.08)', spicy: 'rgba(245, 158, 11, 0.08)', wtf: 'rgba(220, 38, 38, 0.08)' },
  },
};

const lightTheme = {
  colors: {
    background: {
      primary: '#FFFFFF',
      secondary: '#F5F5F5',
      tertiary: '#E8E8E8',
      elevated: '#FAFAFA',
    },
    silver: lightSilverColors,
    purple: { primary: lightSilverColors.primary, light: lightSilverColors.light, dark: lightSilverColors.dark },
    text: {
      primary: '#000000',
      secondary: '#1A1A1A',
      tertiary: '#333333',
      muted: '#555555',
    },
    accent: { success: '#10B981', warning: '#F59E0B', error: '#DC2626', info: '#3B82F6' },
    border: { primary: '#E0E0E0', secondary: '#D0D0D0', focus: '#A0A0A0' },
    card: { safe: 'rgba(16, 185, 129, 0.1)', spicy: 'rgba(245, 158, 11, 0.1)', wtf: 'rgba(220, 38, 38, 0.1)' },
  },
};

const baseTheme = {
  fontFamily: {
    regular: 'Inter-Regular',
    medium: 'Inter-Medium',
    bold: 'Inter-Bold',
    titleMedium: 'SpaceGrotesk-Medium',
    titleBold: 'SpaceGrotesk-Bold',
  },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 },
  borderRadius: { sm: 2, md: 4, lg: 6, xl: 8, xxl: 12, full: 9999 },
  shadows: {
    sm: shadowUtils.small,
    md: shadowUtils.medium,
    lg: shadowUtils.large,
    xl: shadowUtils.xlarge,
    xxl: shadowUtils.xxlarge,
    card: shadowUtils.card,
    modal: shadowUtils.modal,
    fab: shadowUtils.fab,
  },
};

export const theme = { ...baseTheme, ...darkTheme };

type ThemeContextType = {
  theme: typeof theme;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark');

  const resolvedTheme = themeMode === 'system' 
    ? (systemColorScheme === 'light' ? lightTheme : darkTheme)
    : (themeMode === 'light' ? lightTheme : darkTheme);

  const currentTheme = { ...baseTheme, ...resolvedTheme };

  return (
    <ThemeContext.Provider value={{ theme: currentTheme, themeMode, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context.theme;
}

export function useThemeMode() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useThemeMode must be used within a ThemeProvider');
  }
  return { themeMode: context.themeMode, setThemeMode: context.setThemeMode };
}
