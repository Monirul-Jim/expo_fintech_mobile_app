import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { mockTransactions } from '@/features/transactions/mock/transactions';
import { useTheme } from '@/hooks/use-theme';
import { groupByDay } from '@/utils/date';

import { TransactionRow } from '../components/transaction-row';

export function ActivityScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!query.trim()) return mockTransactions;
    const normalized = query.trim().toLowerCase();
    return mockTransactions.filter((transaction) =>
      transaction.title.toLowerCase().includes(normalized),
    );
  }, [query]);

  const groups = useMemo(() => groupByDay(filtered), [filtered]);

  return (
    <ScreenContainer>
      <ThemedText type="subtitle">Activity</ThemedText>

      <TextField
        placeholder="Search transactions"
        value={query}
        onChangeText={setQuery}
        leftAccessory={<Ionicons name="search-outline" size={18} color={theme.textSecondary} />}
      />

      {groups.map((group) => (
        <View key={group.label} style={{ gap: Spacing.two }}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            {group.label}
          </ThemedText>
          <Surface padded={false} style={{ paddingHorizontal: Spacing.three }}>
            {group.data.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                onPress={(item) => router.push(`/transaction/${item.id}`)}
              />
            ))}
          </Surface>
        </View>
      ))}
    </ScreenContainer>
  );
}
