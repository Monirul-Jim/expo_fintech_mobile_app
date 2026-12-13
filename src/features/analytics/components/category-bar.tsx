import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useCategoryLabels } from '@/features/transactions/components/category-icon';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney, money } from '@/types/money';

import type { CategoryBreakdownItem } from '../utils/breakdown';

export function CategoryBar({ item }: { item: CategoryBreakdownItem }) {
  const categoryLabels = useCategoryLabels();
  const theme = useTheme();

  return (
    <View style={{ gap: Spacing.one }}>
      <View style={styles.labelRow}>
        <ThemedText type="small">{categoryLabels[item.category]}</ThemedText>
        <ThemedText type="smallBold">{formatMoney(money(item.totalCents))}</ThemedText>
      </View>
      <View style={[styles.track, { backgroundColor: theme.backgroundElement }]}>
        <View
          style={[
            styles.fill,
            { width: `${Math.max(item.percentage * 100, 3)}%`, backgroundColor: theme.primary },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  track: {
    height: 8,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.pill,
  },
});
