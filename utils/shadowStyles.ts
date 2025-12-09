import { Platform } from 'react-native';

/**
 * Creates shadow styles that work on both React Native and Web
 * On Web, uses boxShadow. On Native, uses shadowColor/shadowOffset/etc.
 * 
 * @param elevation - Number from 1-5 for shadow intensity
 * @param color - Shadow color (default: black with opacity)
 */
export function createShadow(
  elevation: number = 2,
  color: string = 'rgba(0, 0, 0, 0.1)'
) {
  if (Platform.OS === 'web') {
    // Web uses CSS boxShadow
    const shadows = {
      1: '0px 1px 2px rgba(0, 0, 0, 0.1)',
      2: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      3: '0px 4px 8px rgba(0, 0, 0, 0.15)',
      4: '0px 6px 12px rgba(0, 0, 0, 0.2)',
      5: '0px 8px 16px rgba(0, 0, 0, 0.25)',
    };
    
    return {
      boxShadow: shadows[elevation as keyof typeof shadows] || shadows[2],
    };
  }

  // Native uses individual shadow properties
  const elevations = {
    1: { height: 1, radius: 2, opacity: 0.1 },
    2: { height: 2, radius: 4, opacity: 0.1 },
    3: { height: 4, radius: 8, opacity: 0.15 },
    4: { height: 6, radius: 12, opacity: 0.2 },
    5: { height: 8, radius: 16, opacity: 0.25 },
  };

  const config = elevations[elevation as keyof typeof elevations] || elevations[2];

  return {
    shadowColor: color,
    shadowOffset: {
      width: 0,
      height: config.height,
    },
    shadowOpacity: config.opacity,
    shadowRadius: config.radius,
    elevation: elevation, // Android elevation
  };
}

/**
 * Common shadow presets
 */
export const shadows = {
  small: createShadow(1),
  medium: createShadow(2),
  large: createShadow(3),
  xlarge: createShadow(4),
  xxlarge: createShadow(5),
  
  // Custom colors
  card: createShadow(2, 'rgba(0, 0, 0, 0.1)'),
  modal: createShadow(4, 'rgba(0, 0, 0, 0.3)'),
  fab: createShadow(3, 'rgba(0, 0, 0, 0.2)'),
};
