import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Divider } from '@/components/ui/divider';
import { EmptyState } from '@/components/ui/empty-state';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { findAccountsByNumber, type AccountLookupResult } from '@/services/account-directory-service';

export function SelectRecipientScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<AccountLookupResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmedQuery = query.trim();

  useEffect(() => {
    if (!trimmedQuery) return;

    let isCancelled = false;
    const timeout = setTimeout(() => {
      if (isCancelled) return;
      setIsSearching(true);
      findAccountsByNumber(trimmedQuery)
        .then((accounts) => {
          if (!isCancelled) setResults(accounts);
        })
        .catch((searchError) => {
          if (!isCancelled) setError(searchError instanceof Error ? searchError.message : 'Search failed.');
        })
        .finally(() => {
          if (!isCancelled) setIsSearching(false);
        });
    }, 300);

    return () => {
      isCancelled = true;
      clearTimeout(timeout);
    };
  }, [trimmedQuery]);

  const displayedResults = trimmedQuery ? results : [];
  const displayedError = trimmedQuery ? error : null;

  const handleSelect = (account: AccountLookupResult) => {
    router.push({
      pathname: '/send-money/amount',
      params: {
        recipientId: account.userId,
        recipientName: account.fullName,
        accountNumber: account.accountNumber,
        bankName: account.bankName ?? '',
      },
    });
  };

  return (
    <ScreenContainer scrollable={false}>
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: Spacing.four, paddingBottom: Spacing.six }}
        data={displayedResults}
        keyExtractor={(item) => item.userId}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ gap: Spacing.four, paddingBottom: Spacing.three }}>
            <ThemedText type="subtitle">Send money</ThemedText>
            <TextField
              placeholder="Enter recipient's account number"
              value={query}
              onChangeText={setQuery}
              keyboardType="number-pad"
              autoFocus
              leftAccessory={<Ionicons name="search-outline" size={18} color={theme.textSecondary} />}
              rightAccessory={isSearching ? <ActivityIndicator size="small" color={theme.textSecondary} /> : undefined}
              error={displayedError ?? undefined}
              helperText={displayedError ? undefined : "Ask them for their NexaPay account number"}
            />
          </View>
        }
        ListEmptyComponent={
          trimmedQuery && !isSearching && !displayedError ? (
            <EmptyState
              icon={<Ionicons name="person-remove-outline" size={32} color={theme.textSecondary} />}
              title="No account found"
              description="Double-check the account number and try again"
            />
          ) : null
        }
        ItemSeparatorComponent={Divider}
        renderItem={({ item: account }) => (
          <ListRow
            leading={<Avatar name={account.fullName} />}
            title={account.fullName}
            subtitle={
              account.bankName
                ? `•••• ${account.accountNumber.slice(-4)} · ${account.bankName}`
                : `•••• ${account.accountNumber.slice(-4)}`
            }
            onPress={() => handleSelect(account)}
          />
        )}
      />
    </ScreenContainer>
  );
}
