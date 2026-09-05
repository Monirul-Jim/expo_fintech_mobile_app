/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform, type ViewStyle } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
    border: '#E4E5EA',
    surface: '#FFFFFF',
    primary: '#5B4CF0',
    primaryMuted: '#EFECFE',
    onPrimary: '#FFFFFF',
    success: '#1AAE6F',
    successMuted: '#E4F8EF',
    danger: '#E5484D',
    dangerMuted: '#FDECEC',
    warning: '#B98900',
    warningMuted: '#FDF3D8',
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
  card: ['#5B4CF0', '#8B7CFF'] as const,
  cardDark: ['#2A2350', '#5B4CF0'] as const,
  success: ['#1AAE6F', '#3DDC97'] as const,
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
  small: 8,
  medium: 14,
  large: 20,
  xlarge: 28,
  pill: 999,
} as const;

export const Shadow: ViewStyle =
  Platform.OS === 'web'
    ? ({ boxShadow: '0px 12px 24px rgba(20, 20, 43, 0.12)' } as ViewStyle)
    : {
        shadowColor: '#14142B',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 6,
      };
