import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, SectionList, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Divider } from '@/components/ui/divider';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectAllTransactions } from '@/redux/feature/transactionsSlice';
import { useAppSelector } from '@/redux/hooks';
import type { Transaction, TransactionCategory } from '@/types/transaction';
import { groupByDay } from '@/utils/date';

import { TransactionRow } from '../components/transaction-row';

const CATEGORY_FILTER_LABELS: Array<{ key: TransactionCategory | 'ALL'; label: string }> = [
  { key: 'ALL', label: 'All' },
  { key: 'TRANSFER', label: 'Transfer' },
  { key: 'SHOPPING', label: 'Shopping' },
  { key: 'FOOD', label: 'Food' },
  { key: 'TRANSPORT', label: 'Transport' },
  { key: 'ENTERTAINMENT', label: 'Entertainment' },
  { key: 'INCOME', label: 'Income' },
  { key: 'BILLS', label: 'Bills' },
  { key: 'OTHER', label: 'Other' },
];

export function ActivityScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<TransactionCategory | 'ALL'>('ALL');
  const allTransactions = useAppSelector(selectAllTransactions);

  const filtered = useMemo(() => {
    let result = allTransactions;
    if (query.trim()) {
      const normalized = query.trim().toLowerCase();
      result = result.filter((t) => t.title.toLowerCase().includes(normalized));
    }
    if (categoryFilter !== 'ALL') {
      result = result.filter((t) => t.category === categoryFilter);
    }
    return result;
  }, [allTransactions, query, categoryFilter]);

  const groups = useMemo(
    () => groupByDay(filtered).map((group) => ({ title: group.label, data: group.data })),
    [filtered],
  );

  return (
    <ScreenContainer scrollable={false}>
      <SectionList
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: Spacing.four, paddingBottom: Spacing.six }}
        sections={groups}
        keyExtractor={(item: Transaction) => item.id}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <View style={{ gap: Spacing.three, paddingBottom: Spacing.three }}>
            <Animated.View entering={FadeInDown.duration(400).delay(0)}>
              <ThemedText type="subtitle">Activity</ThemedText>
            </Animated.View>
            <Animated.View entering={FadeInDown.duration(400).delay(60)}>
            <TextField
              placeholder="Search transactions"
              value={query}
              onChangeText={setQuery}
              leftAccessory={<Ionicons name="search-outline" size={18} color={theme.textSecondary} />}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: Spacing.two }}>
              {CATEGORY_FILTER_LABELS.map(({ key, label }) => {
                const active = categoryFilter === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setCategoryFilter(key)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: Spacing.two,
                      borderRadius: Radius.pill,
                      backgroundColor: active ? theme.primary : theme.backgroundElement,
                    }}>
                    <ThemedText
                      type="small"
                      style={{ color: active ? theme.onPrimary : theme.text, fontSize: 12 }}>
                      {label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </ScrollView>
            </Animated.View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Ionicons name="receipt-outline" size={32} color={theme.textSecondary} />}
            title="No transactions found"
            description="Try a different search or filter"
          />
        }
        renderSectionHeader={({ section }) => (
          <ThemedText
            type="smallBold"
            themeColor="textSecondary"
            style={{ paddingBottom: Spacing.two, paddingTop: Spacing.three }}>
            {section.title}
          </ThemedText>
        )}
        renderItem={({ item: transaction }) => (
          <TransactionRow transaction={transaction} onPress={(item) => router.push(`/transaction/${item.id}`)} />
        )}
        ItemSeparatorComponent={Divider}
      />
    </ScreenContainer>
  );
}
