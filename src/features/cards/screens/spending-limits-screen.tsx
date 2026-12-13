import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { TranslationKey } from '@/i18n';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { useAppSelector } from '@/redux/hooks';
import { getSpendingLimits, setSpendingLimits } from '@/services/spending-limit-service';
import { formatMoney, money } from '@/types/money';
import { useTranslation } from '@/hooks/use-translation';

type LimitKey = 'daily' | 'monthly';

const PRESETS_IN_DOLLARS = [500, 1000, 2500, 5000];

const LIMIT_CONFIG: { key: LimitKey; titleKey: TranslationKey; subtitleKey: TranslationKey; icon: keyof typeof Ionicons.glyphMap }[] = [
  {
    key: 'daily',
    titleKey: 'limits.dailyTitle',
    subtitleKey: 'limits.dailyHint',
    icon: 'today-outline',
  },
  {
    key: 'monthly',
    titleKey: 'limits.monthlyTitle',
    subtitleKey: 'limits.monthlyHint',
    icon: 'calendar-outline',
  },
];

export function SpendingLimitsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const [limits, setLimits] = useState<Record<LimitKey, number | null>>({ daily: null, monthly: null });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let isMounted = true;
    getSpendingLimits(user.id)
      .then((result) => {
        if (!isMounted) return;
        setLimits({
          daily: result.dailyLimitCents !== null ? result.dailyLimitCents / 100 : null,
          monthly: result.monthlyLimitCents !== null ? result.monthlyLimitCents / 100 : null,
        });
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    setError(null);
    setSaved(false);
    try {
      await setSpendingLimits(user.id, {
        dailyLimitCents: limits.daily !== null ? Math.round(limits.daily * 100) : null,
        monthlyLimitCents: limits.monthly !== null ? Math.round(limits.monthly * 100) : null,
      });
      setSaved(true);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : t('limits.saveError'));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <ScreenContainer scrollable={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={theme.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)}>
        <ThemedText type="subtitle">{t('cards.spendingLimits')}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {t('limits.hint')}
        </ThemedText>
      </Animated.View>

      {LIMIT_CONFIG.map((config, i) => {
        const value = limits[config.key];
        return (
          <Animated.View key={config.key} entering={FadeInDown.duration(400).delay(140 + i * 80)}>
          <View style={{ gap: Spacing.two }}>
            <View style={styles.header}>
              <Ionicons name={config.icon} size={18} color={theme.textSecondary} />
              <View style={{ flex: 1 }}>
                <ThemedText type="smallBold">{t(config.titleKey)}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {t(config.subtitleKey)}
                </ThemedText>
              </View>
            </View>

            <Surface style={{ gap: Spacing.two }}>
              <ThemedText type="title" style={{ fontSize: 26, lineHeight: 32 }}>
                {value !== null ? formatMoney(money(value * 100)) : t('limits.none')}
              </ThemedText>
              <View style={styles.chipRow}>
                {PRESETS_IN_DOLLARS.map((preset) => {
                  const active = value === preset;
                  return (
                    <Pressable
                      key={preset}
                      onPress={() => {
                        setSaved(false);
                        setLimits((current) => ({ ...current, [config.key]: active ? null : preset }));
                      }}
                      style={[
                        styles.chip,
                        { backgroundColor: active ? theme.primary : theme.backgroundElement },
                      ]}>
                      <ThemedText type="small" style={{ color: active ? theme.onPrimary : theme.text }}>
                        ${preset.toLocaleString()}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </Surface>
          </View>
          </Animated.View>
        );
      })}

      <Animated.View entering={FadeInDown.duration(400).delay(320)}>
      {error ? (
        <ThemedText type="small" themeColor="danger">
          {error}
        </ThemedText>
      ) : saved ? (
        <ThemedText type="small" themeColor="success">
          {t('limits.updated')}
        </ThemedText>
      ) : null}

      <Button label={t('limits.save')} onPress={handleSave} loading={isSaving} />
      </Animated.View>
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
