import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney, money } from '@/types/money';

type LimitKey = 'daily' | 'monthly' | 'atm';

const PRESETS_IN_DOLLARS = [500, 1000, 2500, 5000];

const LIMIT_CONFIG: { key: LimitKey; title: string; subtitle: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'daily', title: 'Daily spending limit', subtitle: 'Card purchases per day', icon: 'today-outline' },
  { key: 'monthly', title: 'Monthly spending limit', subtitle: 'Card purchases per month', icon: 'calendar-outline' },
  { key: 'atm', title: 'ATM withdrawal limit', subtitle: 'Cash withdrawals per day', icon: 'cash-outline' },
];

export function SpendingLimitsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [limits, setLimits] = useState<Record<LimitKey, number>>({
    daily: 1000,
    monthly: 5000,
    atm: 500,
  });
  const [saved, setSaved] = useState(false);

  const handleSave = () => setSaved(true);

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
        <Ionicons name="chevron-back" size={24} color={theme.text} />
      </Pressable>

      <ThemedText type="subtitle">Spending limits</ThemedText>

      {LIMIT_CONFIG.map((config) => (
        <View key={config.key} style={{ gap: Spacing.two }}>
          <View style={styles.header}>
            <Ionicons name={config.icon} size={18} color={theme.textSecondary} />
            <View style={{ flex: 1 }}>
              <ThemedText type="smallBold">{config.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {config.subtitle}
              </ThemedText>
            </View>
          </View>

          <Surface style={{ gap: Spacing.two }}>
            <ThemedText type="title" style={{ fontSize: 26, lineHeight: 32 }}>
              {formatMoney(money(limits[config.key] * 100))}
            </ThemedText>
            <View style={styles.chipRow}>
              {PRESETS_IN_DOLLARS.map((preset) => {
                const active = limits[config.key] === preset;
                return (
                  <Pressable
                    key={preset}
                    onPress={() => {
                      setSaved(false);
                      setLimits((current) => ({ ...current, [config.key]: preset }));
                    }}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? theme.primary : theme.backgroundElement,
                      },
                    ]}>
                    <ThemedText
                      type="small"
                      style={{ color: active ? theme.onPrimary : theme.text }}>
                      ${preset.toLocaleString()}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </Surface>
        </View>
      ))}

      {saved ? (
        <ThemedText type="small" themeColor="success">
          Limits updated
        </ThemedText>
      ) : null}

      <Button label="Save limits" onPress={handleSave} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
  },
});
