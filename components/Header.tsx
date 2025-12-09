import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { ChevronLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';

interface HeaderProps {
  title?: string;
  showBackButton?: boolean;
  rightComponent?: React.ReactNode;
}

export default function Header({
  title,
  showBackButton = false,
  rightComponent,
}: HeaderProps) {
  const theme = useTheme();
  const router = useRouter();
  
  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      // Fallback to home if no history
      router.replace('/');
    }
  };
  
  return (
    <View 
      style={[
        styles.container, 
        { backgroundColor: theme.colors.background.primary }
      ]}
    >
      <StatusBar barStyle="light-content" />
      <View style={styles.content}>
        <View style={styles.leftContainer}>
          {showBackButton && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={goBack}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <ChevronLeft size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          )}
          {title && (
            <Text 
              style={[
                styles.title, 
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary,
                  marginLeft: showBackButton ? 4 : 0,
                }
              ]}
              numberOfLines={1}
            >
              {title}
            </Text>
          )}
        </View>
        {rightComponent && (
          <View style={styles.rightContainer}>
            {rightComponent}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 30,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20, // Add top margin to move everything down
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    width: 44,  // Increase touch target
    height: 44, // Increase touch target
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
  title: {
    fontSize: 24,
  },
  rightContainer: {
    justifyContent: 'flex-end',
  },
});