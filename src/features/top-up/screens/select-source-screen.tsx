import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FlatList, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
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
import { useTranslation } from '@/hooks/use-translation';

export function SelectSourceScreen() {
  const { t } = useTranslation();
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
              <ThemedText type="subtitle">{t('topup.title')}</ThemedText>
            </Animated.View>
            <Animated.View entering={FadeInDown.duration(400).delay(60)}>
              <ThemedText type="small" themeColor="textSecondary">
                {t('topup.chooseSource')}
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
            subtitle={t('topup.bankAccount', { last4: account.accountLast4 })}
            trailing={<DirectionalIcon name="chevron-forward" size={18} color={theme.textSecondary} />}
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
              title={t('topup.cardTitle', { network: card.network })}
              subtitle={`•••• ${card.last4}`}
              trailing={<DirectionalIcon name="chevron-forward" size={18} color={theme.textSecondary} />}
              onPress={() => goToAmount(card.id)}
            />

            <View style={{ marginTop: Spacing.four }}>
              <ListRow
                leading={
                  <IconCircle backgroundColor="backgroundElement">
                    <Ionicons name="add-outline" size={20} color={theme.text} />
                  </IconCircle>
                }
                title={t('topup.linkBank')}
                onPress={() => router.push('/bank-accounts/link')}
              />
            </View>
          </View>
        }
      />
    </ScreenContainer>
  );
}
