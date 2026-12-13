import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, Switch, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { Divider } from '@/components/ui/divider';
import { EmptyState } from '@/components/ui/empty-state';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { Pill } from '@/components/ui/pill';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  removeScheduledTransfer,
  selectScheduledTransfers,
  toggleScheduledTransferActive,
} from '@/redux/feature/scheduledTransfersSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { deleteScheduledTransfer, setScheduledTransferActive } from '@/services/scheduled-transfer-service';
import type { ScheduledTransfer } from '@/types/scheduled-transfer';
import { formatMoney, money } from '@/types/money';
import { formatDayLabel } from '@/utils/date';
import { useTranslation } from '@/hooks/use-translation';

export function ScheduledTransfersScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const transfers = useAppSelector(selectScheduledTransfers);

  return (
    <ScreenContainer scrollable={false}>
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: Spacing.four, paddingBottom: Spacing.six }}
        data={transfers}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={{ gap: Spacing.four, paddingBottom: Spacing.four }}>
            <Animated.View entering={FadeInDown.duration(400).delay(0)}>
              <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
                <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
              </Pressable>
            </Animated.View>
            <Animated.View entering={FadeInDown.duration(400).delay(60)}>
              <ThemedText type="subtitle">{t('scheduled.title')}</ThemedText>
            </Animated.View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Ionicons name="repeat-outline" size={32} color={theme.textSecondary} />}
            title={t('scheduled.noneTitle')}
            description={t('scheduled.noneDesc')}
          />
        }
        ItemSeparatorComponent={Divider}
        renderItem={({ item: transfer }: { item: ScheduledTransfer }) => (
          <ListRow
            leading={
              <IconCircle backgroundColor="primaryMuted">
                <Ionicons name="repeat-outline" size={20} color={theme.primary} />
              </IconCircle>
            }
            title={transfer.recipientName}
            subtitle={t('common.next', { date: formatDayLabel(transfer.nextRunAt) })}
            trailing={
              <View style={{ alignItems: 'flex-end', gap: Spacing.one }}>
                <ThemedText type="smallBold">{formatMoney(money(transfer.amountCents))}</ThemedText>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
                  <Pill label={transfer.frequency === 'WEEKLY' ? t('send.weekly') : t('send.monthly')} tone="primary" />
                  <Switch
                    value={transfer.active}
                    onValueChange={(value) => {
                      dispatch(toggleScheduledTransferActive({ id: transfer.id }));
                      setScheduledTransferActive(transfer.id, value).catch(() => {});
                    }}
                  />
                </View>
              </View>
            }
            onPress={() => {
              dispatch(removeScheduledTransfer({ id: transfer.id }));
              deleteScheduledTransfer(transfer.id).catch(() => {});
            }}
          />
        )}
        ListFooterComponent={
          transfers.length > 0 ? (
            <ThemedText
              type="small"
              themeColor="textSecondary"
              style={{ textAlign: 'center', marginTop: Spacing.three }}>
              {t('scheduled.tapToCancel')}
            </ThemedText>
          ) : null
        }
      />
    </ScreenContainer>
  );
}
