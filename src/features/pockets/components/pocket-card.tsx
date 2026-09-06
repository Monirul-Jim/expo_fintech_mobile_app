import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import type { ThemeColor } from '@/constants/theme';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney, money } from '@/types/money';
import type { Pocket } from '@/types/pocket';

const COLOR_TOKENS: Record<Pocket['color'], { solid: ThemeColor; muted: ThemeColor }> = {
  primary: { solid: 'primary', muted: 'primaryMuted' },
  success: { solid: 'success', muted: 'successMuted' },
  warning: { solid: 'warning', muted: 'warningMuted' },
  danger: { solid: 'danger', muted: 'dangerMuted' },
};

export function PocketCard({
  pocket,
  onPress,
  style,
}: {
  pocket: Pocket;
  onPress: () => void;
  style?: ViewStyle;
}) {
  const theme = useTheme();
  const tokens = COLOR_TOKENS[pocket.color];
  const progress = pocket.targetCents ? Math.min(pocket.savedCents / pocket.targetCents, 1) : undefined;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border, opacity: pressed ? 0.85 : 1 },
        style,
      ]}>
      <View style={[styles.iconWrapper, { backgroundColor: theme[tokens.muted] }]}>
        <Ionicons name={pocket.icon as keyof typeof Ionicons.glyphMap} size={20} color={theme[tokens.solid]} />
      </View>

      <ThemedText type="small" numberOfLines={1}>
        {pocket.name}
      </ThemedText>
      <ThemedText type="smallBold" style={{ fontSize: 16 }}>
        {formatMoney(money(pocket.savedCents))}
      </ThemedText>

      {progress !== undefined ? (
        <View style={[styles.track, { backgroundColor: theme.backgroundElement }]}>
          <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: theme[tokens.solid] }]} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 140,
    padding: Spacing.three,
    borderRadius: Radius.large,
    borderWidth: 1,
    gap: Spacing.one,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  track: {
    height: 6,
    borderRadius: Radius.pill,
    overflow: 'hidden',
    marginTop: Spacing.one,
  },
  fill: {
    height: '100%',
    borderRadius: Radius.pill,
  },
});
