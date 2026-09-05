import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Pill } from '@/components/ui/pill';
import { Surface } from '@/components/ui/surface';
import { useTheme } from '@/hooks/use-theme';
import { selectBankAccounts } from '@/redux/feature/bankAccountsSlice';
import { useAppSelector } from '@/redux/hooks';

export function BankAccountsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const accounts = useAppSelector(selectBankAccounts);

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
        <Ionicons name="chevron-back" size={24} color={theme.text} />
      </Pressable>

      <ThemedText type="subtitle">Linked banks</ThemedText>

      <Surface padded={false} style={{ paddingHorizontal: 16 }}>
        {accounts.map((account) => (
          <ListRow
            key={account.id}
            leading={
              <IconCircle backgroundColor="primaryMuted">
                <Ionicons name="business-outline" size={20} color={theme.primary} />
              </IconCircle>
            }
            title={account.bankName}
            subtitle={`•••• ${account.accountLast4}`}
            trailing={
              <Pill
                label={account.status === 'LINKED' ? 'Linked' : 'Pending'}
                tone={account.status === 'LINKED' ? 'success' : 'warning'}
              />
            }
          />
        ))}
      </Surface>

      <Button label="Link a new bank" variant="secondary" onPress={() => router.push('/bank-accounts/link')} />
    </ScreenContainer>
  );
}
