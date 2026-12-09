import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FlatList, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Divider } from '@/components/ui/divider';
import { FrozenCardNotice } from '@/components/ui/frozen-card-notice';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Spacing } from '@/constants/theme';
import { selectBankAccounts } from '@/redux/feature/bankAccountsSlice';
import { selectPrimaryCard } from '@/redux/feature/cardsSlice';
import { selectWallet } from '@/redux/feature/walletSlice';
import { useAppSelector } from '@/redux/hooks';
import { useTheme } from '@/hooks/use-theme';
import type { BankAccount } from '@/types/bank-account';

export function SelectSourceScreen() {
  const router = useRouter();
  const theme = useTheme();
  const bankAccounts = useAppSelector(selectBankAccounts);
  const card = useAppSelector(selectPrimaryCard);
  const wallet = useAppSelector(selectWallet);

  const goToAmount = (sourceId: string) => {
    router.push({ pathname: '/top-up/amount', params: { sourceId } });
  };

  if (wallet.isFrozen) {
    return (
      <ScreenContainer scrollable={false}>
        <FrozenCardNotice isReportedLost={wallet.isReportedLost} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable={false}>
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: Spacing.four, paddingBottom: Spacing.six }}
        data={bankAccounts}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={{ gap: Spacing.two, paddingBottom: Spacing.three }}>
            <Animated.View entering={FadeInDown.duration(400).delay(0)}>
              <ThemedText type="subtitle">Add money</ThemedText>
            </Animated.View>
            <Animated.View entering={FadeInDown.duration(400).delay(60)}>
              <ThemedText type="small" themeColor="textSecondary">
                Choose a funding source
              </ThemedText>
            </Animated.View>
          </View>
        }
        ItemSeparatorComponent={Divider}
        renderItem={({ item: account }: { item: BankAccount }) => (
          <ListRow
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
        )}
        ListFooterComponent={
          <View>
            <Divider />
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

            <View style={{ marginTop: Spacing.four }}>
              <ListRow
                leading={
                  <IconCircle backgroundColor="backgroundElement">
                    <Ionicons name="add-outline" size={20} color={theme.text} />
                  </IconCircle>
                }
                title="Link a new bank"
                onPress={() => router.push('/bank-accounts/link')}
              />
            </View>
          </View>
        }
      />
    </ScreenContainer>
  );
}
