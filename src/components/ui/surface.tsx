import { StyleSheet, View, type ViewProps } from 'react-native';

import { Radius, Shadow, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type SurfaceProps = ViewProps & {
  padded?: boolean;
  elevated?: boolean;
};

/** A themed rounded container used for cards, panels, and grouped list sections. */
export function Surface({ padded = true, elevated = false, style, ...viewProps }: SurfaceProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.base,
        { backgroundColor: theme.surface, borderColor: theme.border },
        padded && styles.padded,
        elevated && Shadow,
        style,
      ]}
      {...viewProps}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.large,
    borderWidth: StyleSheet.hairlineWidth,
  },
  padded: {
    padding: Spacing.four,
  },
});
