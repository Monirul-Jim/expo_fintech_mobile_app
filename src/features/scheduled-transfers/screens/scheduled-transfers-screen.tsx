import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { EmptyState } from '@/components/ui/empty-state';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { Pill } from '@/components/ui/pill';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  removeScheduledTransfer,
  selectScheduledTransfers,
  toggleScheduledTransferActive,
} from '@/redux/feature/scheduledTransfersSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { formatMoney, money } from '@/types/money';
import { formatDayLabel } from '@/utils/date';

export function ScheduledTransfersScreen() {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const transfers = useAppSelector(selectScheduledTransfers);

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
        <Ionicons name="chevron-back" size={24} color={theme.text} />
      </Pressable>

      <ThemedText type="subtitle">Scheduled payments</ThemedText>

      {transfers.length === 0 ? (
        <EmptyState
          icon={<Ionicons name="repeat-outline" size={32} color={theme.textSecondary} />}
          title="No scheduled payments"
          description="Turn on “Repeat this payment” when sending money to set one up"
        />
      ) : (
        <Surface padded={false} style={{ paddingHorizontal: Spacing.three }}>
          {transfers.map((transfer) => (
            <ListRow
              key={transfer.id}
              leading={
                <IconCircle backgroundColor="primaryMuted">
                  <Ionicons name="repeat-outline" size={20} color={theme.primary} />
                </IconCircle>
              }
              title={transfer.recipientName}
              subtitle={`Next: ${formatDayLabel(transfer.nextRunAt)}`}
              trailing={
                <View style={{ alignItems: 'flex-end', gap: Spacing.one }}>
                  <ThemedText type="smallBold">{formatMoney(money(transfer.amountCents))}</ThemedText>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
                    <Pill label={transfer.frequency === 'WEEKLY' ? 'Weekly' : 'Monthly'} tone="primary" />
                    <Switch
                      value={transfer.active}
                      onValueChange={() => {
                        dispatch(toggleScheduledTransferActive({ id: transfer.id }));
                      }}
                    />
                  </View>
                </View>
              }
              onPress={() => dispatch(removeScheduledTransfer({ id: transfer.id }))}
            />
          ))}
        </Surface>
      )}

      {transfers.length > 0 ? (
        <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          Tap a payment to cancel it
        </ThemedText>
      ) : null}
    </ScreenContainer>
  );
}
