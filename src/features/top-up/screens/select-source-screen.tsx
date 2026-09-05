import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { selectBankAccounts } from '@/redux/feature/bankAccountsSlice';
import { selectPrimaryCard } from '@/redux/feature/cardsSlice';
import { useAppSelector } from '@/redux/hooks';
import { useTheme } from '@/hooks/use-theme';

export function SelectSourceScreen() {
  const router = useRouter();
  const theme = useTheme();
  const bankAccounts = useAppSelector(selectBankAccounts);
  const card = useAppSelector(selectPrimaryCard);

  const goToAmount = (sourceId: string) => {
    router.push({ pathname: '/top-up/amount', params: { sourceId } });
  };

  return (
    <ScreenContainer>
      <ThemedText type="subtitle">Add money</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Choose a funding source
      </ThemedText>

      <Surface padded={false} style={{ paddingHorizontal: Spacing.three }}>
        {bankAccounts.map((account) => (
          <ListRow
            key={account.id}
            leading={
              <IconCircle backgroundColor="primaryMuted">
                <Ionicons name="business-outline" size={20} color={theme.primary} />
              </IconCircle>
            }
            title={account.bankName}
            subtitle={`Bank account •••• ${account.accountLast4}`}
            trailing={<Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />}
            onPress={() => goToAmount(account.id)}
          />
        ))}
        <ListRow
          leading={
            <IconCircle>
              <Ionicons name="card-outline" size={20} color={theme.text} />
            </IconCircle>
          }
          title={`${card.network} card`}
          subtitle={`•••• ${card.last4}`}
          trailing={<Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />}
          onPress={() => goToAmount(card.id)}
        />
      </Surface>

      <ListRow
        leading={
          <IconCircle backgroundColor="backgroundElement">
            <Ionicons name="add-outline" size={20} color={theme.text} />
          </IconCircle>
        }
        title="Link a new bank"
        onPress={() => router.push('/bank-accounts/link')}
      />
    </ScreenContainer>
  );
}
