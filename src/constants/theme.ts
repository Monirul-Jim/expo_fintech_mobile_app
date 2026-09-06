/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform, type ViewStyle } from 'react-native';

export const Colors = {
  light: {
    text: '#0B1220',
    background: '#F6F7FA',
    backgroundElement: '#EEF0F4',
    backgroundSelected: '#E3E7EF',
    textSecondary: '#5B6472',
    border: '#E1E4EB',
    surface: '#FFFFFF',
    primary: '#16274F',
    primaryMuted: '#E7EAF3',
    onPrimary: '#FFFFFF',
    success: '#177350',
    successMuted: '#E3F5EC',
    danger: '#C2373D',
    dangerMuted: '#FBEAEA',
    warning: '#93670C',
    warningMuted: '#FBF1D9',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
    border: '#2C2D31',
    surface: '#151517',
    primary: '#8B7CFF',
    primaryMuted: '#241F42',
    onPrimary: '#0B0B0F',
    success: '#3DDC97',
    successMuted: '#0F2C22',
    danger: '#FF6B70',
    dangerMuted: '#3A1618',
    warning: '#F2C94C',
    warningMuted: '#3A2E0C',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** Gradient endpoints for premium surfaces (virtual card, hero balance panel). */
export const Gradients = {
  card: ['#0E1B39', '#20335F'] as const,
  cardDark: ['#2A2350', '#5B4CF0'] as const,
  success: ['#125C40', '#177350'] as const,
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

export const Radius = {
  small: 6,
  medium: 10,
  large: 14,
  xlarge: 18,
  pill: 999,
} as const;

export const Shadow: ViewStyle =
  Platform.OS === 'web'
    ? ({ boxShadow: '0px 6px 16px rgba(11, 18, 32, 0.08)' } as ViewStyle)
    : {
        shadowColor: '#0B1220',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 4,
      };
