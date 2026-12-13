import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { BarChart } from 'react-native-gifted-charts';

import { ThemedText } from '@/components/themed-text';
import { IconCircle } from '@/components/ui/icon-circle';
import { Pill } from '@/components/ui/pill';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Radius, Spacing } from '@/constants/theme';
import { CategoryBar } from '@/features/analytics/components/category-bar';
import { computeCategoryBreakdown, computeIncomeExpenseTotals } from '@/features/analytics/utils/breakdown';
import { useCategoryLabels } from '@/features/transactions/components/category-icon';
import { useTheme } from '@/hooks/use-theme';
import { selectBudgets } from '@/redux/feature/budgetsSlice';
import { selectAllTransactions } from '@/redux/feature/transactionsSlice';
import { useAppSelector } from '@/redux/hooks';
import { formatMoney, money } from '@/types/money';
import { useTranslation } from '@/hooks/use-translation';

export function InsightsScreen() {
  const { t } = useTranslation();
  const categoryLabels = useCategoryLabels();
  const router = useRouter();
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const budgets = useAppSelector(selectBudgets);
  const transactions = useAppSelector(selectAllTransactions);
  const breakdown = useMemo(() => computeCategoryBreakdown(transactions), [transactions]);
  const { incomeCents, expenseCents } = useMemo(
    () => computeIncomeExpenseTotals(transactions),
    [transactions],
  );

  const budgetProgress = budgets.map((budget) => {
    const spentCents = breakdown.find((item) => item.category === budget.category)?.totalCents ?? 0;
    const ratio = budget.limitCents === 0 ? 0 : spentCents / budget.limitCents;
    return { ...budget, spentCents, ratio };
  });
  const nearLimit = budgetProgress.filter((item) => item.ratio >= 0.9);

  const barData = breakdown.slice(0, 5).map((item) => ({
    value: item.totalCents / 100,
    label: categoryLabels[item.category].substring(0, 6),
    frontColor: theme.primary,
    topLabelComponent: () => null,
  }));

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <ThemedText type="subtitle">{t('insights.title')}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">{t('insights.thisMonth')}</ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(80)} style={{ flexDirection: 'row', gap: Spacing.three }}>
        <Surface style={{ flex: 1, gap: Spacing.one }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <IconCircle backgroundColor="successMuted" size={36}>
              <Ionicons name="arrow-down-outline" size={16} color={theme.success} />
            </IconCircle>
            <ThemedText type="small" themeColor="textSecondary">
              {t('insights.income')}
            </ThemedText>
          </View>
          <ThemedText type="smallBold" style={{ fontSize: 18 }}>
            {formatMoney(money(incomeCents))}
          </ThemedText>
        </Surface>

        <Surface style={{ flex: 1, gap: Spacing.one }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <IconCircle backgroundColor="dangerMuted" size={36}>
              <Ionicons name="arrow-up-outline" size={16} color={theme.danger} />
            </IconCircle>
            <ThemedText type="small" themeColor="textSecondary">
              {t('insights.expenses')}
            </ThemedText>
          </View>
          <ThemedText type="smallBold" style={{ fontSize: 18 }}>
            {formatMoney(money(expenseCents))}
          </ThemedText>
        </Surface>
      </Animated.View>

      {nearLimit.length > 0 ? (
        <Surface style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, backgroundColor: theme.warningMuted, borderColor: theme.warningMuted }}>
          <Ionicons name="warning-outline" size={20} color={theme.warning} />
          <ThemedText type="small" style={{ flex: 1, color: theme.warning }}>
            {t('insights.nearLimit', { category: categoryLabels[nearLimit[0].category] })}
          </ThemedText>
        </Surface>
      ) : null}

      <Animated.View entering={FadeInDown.duration(400).delay(160)} style={{ gap: Spacing.two }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <ThemedText type="smallBold">{t('insights.budgets')}</ThemedText>
          <ThemedText type="linkPrimary" onPress={() => router.push('/budgets')}>
            {t('insights.manage')}
          </ThemedText>
        </View>
        <Surface style={{ gap: Spacing.three }}>
          {budgetProgress.map((budget) => (
            <View key={budget.category} style={{ gap: Spacing.one }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <ThemedText type="small">{categoryLabels[budget.category]}</ThemedText>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
                  <ThemedText type="smallBold">
                    {formatMoney(money(budget.spentCents))} / {formatMoney(money(budget.limitCents))}
                  </ThemedText>
                  {budget.ratio >= 1 ? <Pill label={t('insights.over')} tone="danger" /> : null}
                </View>
              </View>
              <View style={{ height: 8, borderRadius: Radius.pill, backgroundColor: theme.backgroundElement, overflow: 'hidden' }}>
                <View
                  style={{
                    height: '100%',
                    width: `${Math.min(budget.ratio, 1) * 100}%`,
                    borderRadius: Radius.pill,
                    backgroundColor: budget.ratio >= 1 ? theme.danger : budget.ratio >= 0.9 ? theme.warning : theme.primary,
                  }}
                />
              </View>
            </View>
          ))}
        </Surface>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(240)} style={{ gap: Spacing.two }}>
        <ThemedText type="smallBold">{t('insights.byCategory')}</ThemedText>

        {barData.length > 0 ? (
          <Surface style={{ overflow: 'hidden' }}>
            <BarChart
              data={barData}
              width={screenWidth - 80}
              height={160}
              barWidth={28}
              spacing={16}
              hideRules
              noOfSections={4}
              barBorderRadius={4}
              yAxisThickness={0}
              xAxisThickness={1}
              xAxisColor={theme.border}
              yAxisTextStyle={{ color: theme.textSecondary, fontSize: 10 }}
              labelWidth={40}
              xAxisLabelTextStyle={{ color: theme.textSecondary, fontSize: 9 }}
              isAnimated
            />
          </Surface>
        ) : null}

        <Surface style={{ gap: Spacing.three }}>
          {breakdown.map((item) => (
            <CategoryBar key={item.category} item={item} />
          ))}
        </Surface>
      </Animated.View>
    </ScreenContainer>
  );
}
