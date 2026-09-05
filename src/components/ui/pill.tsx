import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type PillTone = 'neutral' | 'success' | 'danger' | 'warning' | 'primary';

export type PillProps = {
  label: string;
  tone?: PillTone;
};

export function Pill({ label, tone = 'neutral' }: PillProps) {
  const theme = useTheme();

  const { background, foreground } = {
    neutral: { background: theme.backgroundElement, foreground: theme.textSecondary },
    success: { background: theme.successMuted, foreground: theme.success },
    danger: { background: theme.dangerMuted, foreground: theme.danger },
    warning: { background: theme.warningMuted, foreground: theme.warning },
    primary: { background: theme.primaryMuted, foreground: theme.primary },
  }[tone];

  return (
    <View style={[styles.base, { backgroundColor: background }]}>
      <ThemedText type="smallBold" style={{ color: foreground }}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Radius.pill,
  },
});
