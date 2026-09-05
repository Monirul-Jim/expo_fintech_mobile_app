import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { EmptyState } from '@/components/ui/empty-state';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { mockRecipients } from '@/features/send-money/mock/recipients';
import { useTheme } from '@/hooks/use-theme';
import { TextField } from '@/components/ui/text-field';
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
    <ScreenContainer>
      <ThemedText type="subtitle">Send money</ThemedText>

      <TextField
        placeholder="Search by name or @handle"
        value={query}
        onChangeText={setQuery}
        autoFocus
        leftAccessory={<Ionicons name="search-outline" size={18} color={theme.textSecondary} />}
      />

      {results.length === 0 ? (
        <EmptyState
          icon={<Ionicons name="people-outline" size={32} color={theme.textSecondary} />}
          title="No recipients found"
          description="Try a different name or handle"
        />
      ) : (
        <Surface padded={false} style={{ paddingHorizontal: Spacing.three }}>
          {results.map((recipient) => (
            <ListRow
              key={recipient.id}
              leading={<Avatar name={recipient.fullName} />}
              title={recipient.fullName}
              subtitle={recipient.handle}
              onPress={() => handleSelect(recipient)}
            />
          ))}
        </Surface>
      )}
    </ScreenContainer>
  );
}
