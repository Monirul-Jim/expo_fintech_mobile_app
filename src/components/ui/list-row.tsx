import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

export type ListRowProps = Omit<PressableProps, 'children' | 'style'> & {
  leading?: ReactNode;
  title: string;
  subtitle?: string;
  /** Lines before the subtitle truncates with an ellipsis. 0 wraps with no limit. Defaults to 1. */
  subtitleNumberOfLines?: number;
  trailing?: ReactNode;
};

export function ListRow({
  leading,
  title,
  subtitle,
  subtitleNumberOfLines = 1,
  trailing,
  ...pressableProps
}: ListRowProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && pressableProps.onPress && styles.pressed]}
      {...pressableProps}>
      {leading}
      <View style={styles.textColumn}>
        <ThemedText type="default" numberOfLines={1}>
          {title}
        </ThemedText>
        {subtitle ? (
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={subtitleNumberOfLines}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {trailing}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two + 2,
  },
  pressed: {
    opacity: 0.6,
  },
  textColumn: {
    flex: 1,
    gap: 2,
  },
});
