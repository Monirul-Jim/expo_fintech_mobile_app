import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { EXCHANGE_RATES_FROM_USD } from '@/constants/exchange-rates';
import { Radius, Spacing } from '@/constants/theme';
import { BalanceCard } from '@/features/dashboard/components/balance-card';
import { QuickActions, type QuickAction } from '@/features/dashboard/components/quick-actions';
import { PocketCard } from '@/features/pockets/components/pocket-card';
import { TransactionRow } from '@/features/transactions/components/transaction-row';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/hooks/use-translation';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { selectUnreadNotificationCount } from '@/redux/feature/notificationsSlice';
import { selectPockets } from '@/redux/feature/pocketsSlice';
import { selectPreferences } from '@/redux/feature/preferencesSlice';
import { selectAllTransactions } from '@/redux/feature/transactionsSlice';
import { selectWallet } from '@/redux/feature/walletSlice';
import { useAppSelector } from '@/redux/hooks';
import { convertMoney, money } from '@/types/money';

export function DashboardScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useTranslation();
  const user = useAppSelector(selectCurrentUser);
  const wallet = useAppSelector(selectWallet);
  const pockets = useAppSelector(selectPockets);
  const { currency } = useAppSelector(selectPreferences);
  const firstName = user?.fullName.split(' ')[0] ?? t('dashboard.greetingFallback');
  const recentTransactions = useAppSelector(selectAllTransactions).slice(0, 4);
  const unreadCount = useAppSelector(selectUnreadNotificationCount);

  const displayBalance = convertMoney(money(wallet.balanceInCents), currency, EXCHANGE_RATES_FROM_USD);

  const quickActions: QuickAction[] = [
    { key: 'send', label: t('dashboard.send'), icon: 'arrow-up-outline', onPress: () => router.push('/send-money') },
    { key: 'request', label: t('dashboard.request'), icon: 'arrow-down-outline', onPress: () => router.push('/request-money') },
    { key: 'pay', label: t('dashboard.pay'), icon: 'qr-code-outline', onPress: () => router.push('/pay') },
    { key: 'topup', label: t('dashboard.topUp'), icon: 'add-outline', onPress: () => router.push('/top-up') },
  ];

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)} style={styles.header}>
        <ThemedText type="subtitle">{t('dashboard.greeting', { name: firstName })}</ThemedText>
        <Pressable onPress={() => router.push('/notifications')} hitSlop={8} style={styles.bellButton}>
          <Ionicons name="notifications-outline" size={24} color={theme.text} />
          {unreadCount > 0 ? (
            <View style={[styles.badge, { backgroundColor: theme.danger, borderColor: theme.background }]} />
          ) : null}
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(80)}>
        <BalanceCard
          balance={displayBalance}
          cardLast4={wallet.accountNumberLast4}
          holderName={user?.fullName ?? t('profile.memberFallback')}
        />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(160)}>
        <QuickActions actions={quickActions} />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(240)} style={{ gap: Spacing.two }}>
        <View style={styles.sectionHeader}>
          <ThemedText type="smallBold">{t('dashboard.pockets')}</ThemedText>
          <ThemedText type="linkPrimary" onPress={() => router.push('/pockets')}>
            {t('common.seeAll')}
          </ThemedText>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.three }}>
          {pockets.map((pocket) => (
            <PocketCard key={pocket.id} pocket={pocket} onPress={() => router.push(`/pockets/${pocket.id}`)} />
          ))}
          <Pressable
            onPress={() => router.push('/pockets/create')}
            style={{
              width: 140,
              minHeight: 120,
              borderRadius: Radius.large,
              borderWidth: 1,
              borderStyle: 'dashed',
              borderColor: theme.border,
              alignItems: 'center',
              justifyContent: 'center',
              gap: Spacing.one,
            }}>
            <IconCircle backgroundColor="backgroundElement">
              <Ionicons name="add" size={20} color={theme.text} />
            </IconCircle>
            <ThemedText type="small" themeColor="textSecondary">
              {t('dashboard.newPocket')}
            </ThemedText>
          </Pressable>
        </ScrollView>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(320)}>
        <View style={styles.sectionHeader}>
          <ThemedText type="smallBold">{t('dashboard.recentTransactions')}</ThemedText>
          <ThemedText type="linkPrimary" onPress={() => router.push('/(app)/activity')}>
            {t('common.seeAll')}
          </ThemedText>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(380)}>
        <Surface padded={false} style={styles.transactionsSurface}>
          <View style={styles.transactionsList}>
            {recentTransactions.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                onPress={(item) => router.push(`/transaction/${item.id}`)}
              />
            ))}
          </View>
        </Surface>
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bellButton: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    end: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  transactionsSurface: {
    paddingHorizontal: Spacing.three,
  },
  transactionsList: {
    gap: 0,
  },
});
