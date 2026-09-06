import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { SectionList, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Divider } from '@/components/ui/divider';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectAllTransactions } from '@/redux/feature/transactionsSlice';
import { useAppSelector } from '@/redux/hooks';
import type { Transaction } from '@/types/transaction';
import { groupByDay } from '@/utils/date';

import { TransactionRow } from '../components/transaction-row';

export function ActivityScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const allTransactions = useAppSelector(selectAllTransactions);

  const filtered = useMemo(() => {
    if (!query.trim()) return allTransactions;
    const normalized = query.trim().toLowerCase();
    return allTransactions.filter((transaction) =>
      transaction.title.toLowerCase().includes(normalized),
    );
  }, [allTransactions, query]);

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
          <View style={{ gap: Spacing.four, paddingBottom: Spacing.three }}>
            <ThemedText type="subtitle">Activity</ThemedText>
            <TextField
              placeholder="Search transactions"
              value={query}
              onChangeText={setQuery}
              leftAccessory={<Ionicons name="search-outline" size={18} color={theme.textSecondary} />}
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Ionicons name="receipt-outline" size={32} color={theme.textSecondary} />}
            title="No transactions found"
            description="Try a different search"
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
