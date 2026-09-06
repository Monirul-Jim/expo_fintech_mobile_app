import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconCircle } from '@/components/ui/icon-circle';
import { Pill } from '@/components/ui/pill';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Radius, Spacing } from '@/constants/theme';
import { CategoryBar } from '@/features/analytics/components/category-bar';
import { computeCategoryBreakdown, computeIncomeExpenseTotals } from '@/features/analytics/utils/breakdown';
import { CATEGORY_LABELS } from '@/features/transactions/components/category-icon';
import { useTheme } from '@/hooks/use-theme';
import { selectBudgets } from '@/redux/feature/budgetsSlice';
import { selectAllTransactions } from '@/redux/feature/transactionsSlice';
import { useAppSelector } from '@/redux/hooks';
import { formatMoney, money } from '@/types/money';

export function InsightsScreen() {
  const router = useRouter();
  const theme = useTheme();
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

  return (
    <ScreenContainer>
      <ThemedText type="subtitle">Insights</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        This month
      </ThemedText>

      <View style={{ flexDirection: 'row', gap: Spacing.three }}>
        <Surface style={{ flex: 1, gap: Spacing.one }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <IconCircle backgroundColor="successMuted" size={36}>
              <Ionicons name="arrow-down-outline" size={16} color={theme.success} />
            </IconCircle>
            <ThemedText type="small" themeColor="textSecondary">
              Income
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
              Expenses
            </ThemedText>
          </View>
          <ThemedText type="smallBold" style={{ fontSize: 18 }}>
            {formatMoney(money(expenseCents))}
          </ThemedText>
        </Surface>
      </View>

      {nearLimit.length > 0 ? (
        <Surface style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, backgroundColor: theme.warningMuted, borderColor: theme.warningMuted }}>
          <Ionicons name="warning-outline" size={20} color={theme.warning} />
          <ThemedText type="small" style={{ flex: 1, color: theme.warning }}>
            You&apos;re close to your {CATEGORY_LABELS[nearLimit[0].category]} budget this month
          </ThemedText>
        </Surface>
      ) : null}

      <View style={{ gap: Spacing.two }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <ThemedText type="smallBold">Budgets</ThemedText>
          <ThemedText type="linkPrimary" onPress={() => router.push('/budgets')}>
            Manage
          </ThemedText>
        </View>
        <Surface style={{ gap: Spacing.three }}>
          {budgetProgress.map((budget) => (
            <View key={budget.category} style={{ gap: Spacing.one }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <ThemedText type="small">{CATEGORY_LABELS[budget.category]}</ThemedText>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
                  <ThemedText type="smallBold">
                    {formatMoney(money(budget.spentCents))} / {formatMoney(money(budget.limitCents))}
                  </ThemedText>
                  {budget.ratio >= 1 ? <Pill label="Over" tone="danger" /> : null}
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
      </View>

      <View style={{ gap: Spacing.two }}>
        <ThemedText type="smallBold">Spending by category</ThemedText>
        <Surface style={{ gap: Spacing.three }}>
          {breakdown.map((item) => (
            <CategoryBar key={item.category} item={item} />
          ))}
        </Surface>
      </View>
    </ScreenContainer>
  );
}
