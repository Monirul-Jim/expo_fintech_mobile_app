import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Radius, Spacing } from '@/constants/theme';
import { CategoryIcon, useCategoryLabels } from '@/features/transactions/components/category-icon';
import { useTheme } from '@/hooks/use-theme';
import { selectBudgets, setBudgetLimit } from '@/redux/feature/budgetsSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { formatMoney, money } from '@/types/money';
import { useTranslation } from '@/hooks/use-translation';

const PRESETS_IN_DOLLARS = [100, 200, 300, 500];

export function BudgetsScreen() {
  const { t } = useTranslation();
  const categoryLabels = useCategoryLabels();
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const budgets = useAppSelector(selectBudgets);

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)}>
        <ThemedText type="subtitle">{t('budgets.title')}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {t('budgets.hint')}
        </ThemedText>
      </Animated.View>

      {budgets.map((budget, i) => (
        <Animated.View key={budget.category} entering={FadeInDown.duration(400).delay(140 + i * 60)}>
        <Surface style={{ gap: Spacing.two }}>
          <View style={styles.header}>
            <CategoryIcon category={budget.category} />
            <View style={{ flex: 1 }}>
              <ThemedText type="smallBold">{categoryLabels[budget.category]}</ThemedText>
              <ThemedText type="title" style={{ fontSize: 22, lineHeight: 28 }}>
                {formatMoney(money(budget.limitCents))}
                <ThemedText type="small" themeColor="textSecondary">
                  {' '}
                  {t('budgets.perMonth')}
                </ThemedText>
              </ThemedText>
            </View>
          </View>

          <View style={styles.chipRow}>
            {PRESETS_IN_DOLLARS.map((preset) => {
              const active = budget.limitCents === preset * 100;
              return (
                <Pressable
                  key={preset}
                  onPress={() =>
                    dispatch(setBudgetLimit({ category: budget.category, limitCents: preset * 100 }))
                  }
                  style={[styles.chip, { backgroundColor: active ? theme.primary : theme.backgroundElement }]}>
                  <ThemedText type="small" style={{ color: active ? theme.onPrimary : theme.text }}>
                    ${preset}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </Surface>
        </Animated.View>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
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
