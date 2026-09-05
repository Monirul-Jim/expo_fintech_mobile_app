import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type IconCircleProps = {
  children: ReactNode;
  backgroundColor?: ThemeColor;
  size?: number;
};

export function IconCircle({ children, backgroundColor = 'backgroundElement', size = 44 }: IconCircleProps) {
  const theme = useTheme();
  const dimensionStyle = { width: size, height: size, borderRadius: size / 2 };

  return (
    <View style={[styles.base, dimensionStyle, { backgroundColor: theme[backgroundColor] }]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
