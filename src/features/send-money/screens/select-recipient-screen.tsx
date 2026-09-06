import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Divider } from '@/components/ui/divider';
import { EmptyState } from '@/components/ui/empty-state';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { mockRecipients } from '@/features/send-money/mock/recipients';
import { useTheme } from '@/hooks/use-theme';
import type { Recipient } from '@/types/user';

export function SelectRecipientScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return mockRecipients;
    return mockRecipients.filter(
      (recipient) =>
        recipient.fullName.toLowerCase().includes(normalized) ||
        recipient.handle.toLowerCase().includes(normalized),
    );
  }, [query]);

  const handleSelect = (recipient: Recipient) => {
    router.push({ pathname: '/send-money/amount', params: { recipientId: recipient.id } });
  };

  return (
    <ScreenContainer scrollable={false}>
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: Spacing.four, paddingBottom: Spacing.six }}
        data={results}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ gap: Spacing.four, paddingBottom: Spacing.three }}>
            <ThemedText type="subtitle">Send money</ThemedText>
            <TextField
              placeholder="Search by name or @handle"
              value={query}
              onChangeText={setQuery}
              autoFocus
              leftAccessory={<Ionicons name="search-outline" size={18} color={theme.textSecondary} />}
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Ionicons name="people-outline" size={32} color={theme.textSecondary} />}
            title="No recipients found"
            description="Try a different name or handle"
          />
        }
        ItemSeparatorComponent={Divider}
        renderItem={({ item: recipient }) => (
          <ListRow
            leading={<Avatar name={recipient.fullName} />}
            title={recipient.fullName}
            subtitle={recipient.handle}
            onPress={() => handleSelect(recipient)}
          />
        )}
      />
    </ScreenContainer>
  );
}
