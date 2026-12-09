import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { EmptyState } from '@/components/ui/empty-state';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { Pill } from '@/components/ui/pill';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectBankAccounts } from '@/redux/feature/bankAccountsSlice';
import { useAppSelector } from '@/redux/hooks';
import type { BankAccount } from '@/types/bank-account';

export function BankAccountsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const accounts = useAppSelector(selectBankAccounts);

  return (
    <ScreenContainer scrollable={false}>
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: Spacing.four, paddingBottom: Spacing.six }}
        data={accounts}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={{ gap: Spacing.four, paddingBottom: Spacing.four }}>
            <Animated.View entering={FadeInDown.duration(400).delay(0)}>
              <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
                <Ionicons name="chevron-back" size={24} color={theme.text} />
              </Pressable>
            </Animated.View>
            <Animated.View entering={FadeInDown.duration(400).delay(60)}>
              <ThemedText type="subtitle">Linked banks</ThemedText>
            </Animated.View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={
              <IconCircle size={56} backgroundColor="backgroundElement">
                <Ionicons name="business-outline" size={24} color={theme.textSecondary} />
              </IconCircle>
            }
            title="No banks linked yet"
            description="Link a bank account to top up your wallet"
          />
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
            subtitle={`•••• ${account.accountLast4}`}
            trailing={
              <Pill
                label={account.status === 'LINKED' ? 'Linked' : 'Pending'}
                tone={account.status === 'LINKED' ? 'success' : 'warning'}
              />
            }
          />
        )}
        ListFooterComponent={
          <View style={{ marginTop: Spacing.four }}>
            <Button
              label="Link a new bank"
              variant="secondary"
              onPress={() => router.push('/bank-accounts/link')}
            />
          </View>
        }
      />
    </ScreenContainer>
  );
}
