import { useRouter } from 'expo-router';
import { I18nManager, Pressable, Share, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { Pill, type PillTone } from '@/components/ui/pill';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney, formatSignedMoney } from '@/types/money';
import { useCategoryLabels } from '@/features/transactions/components/category-icon';
import type { Transaction, TransactionStatus } from '@/types/transaction';
import { formatDayLabel, formatTime } from '@/utils/date';

import { CategoryIcon } from '../components/category-icon';
import { useTranslation } from '@/hooks/use-translation';

const STATUS_TONE: Record<TransactionStatus, PillTone> = {
  COMPLETED: 'success',
  PENDING: 'warning',
  FAILED: 'danger',
  REVERSED: 'primary',
};

export function TransactionDetailScreen({ transaction }: { transaction: Transaction }) {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();

  const statusLabels = {
    PENDING: t('status.pending'),
    COMPLETED: t('status.completed'),
    FAILED: t('status.failed'),
    REVERSED: t('status.reversed'),
  };
  const statusLabel = statusLabels[transaction.status];
  const categoryLabels = useCategoryLabels();

  const handleShareReceipt = () => {
    const lines = [
      '━━━━━━━━━━━━━━━━━━━━━━',
      `       ${t('txn.receiptTitle')}       `,
      '━━━━━━━━━━━━━━━━━━━━━━',
      `📋 ${transaction.title}`,
      `💰 ${t('txn.receiptAmount')}: ${formatSignedMoney(transaction.amount)}`,
      `📅 ${t('txn.date')}: ${formatDayLabel(transaction.occurredAt)}`,
      `🕐 ${t('txn.time')}: ${formatTime(transaction.occurredAt)}`,
      `🏷️  ${t('txn.receiptCategory')}: ${categoryLabels[transaction.category]}`,
      `✅ ${t('txn.receiptStatus')}: ${statusLabel}`,
      `🔑 ID: ${transaction.id}`,
      '━━━━━━━━━━━━━━━━━━━━━━',
      t('txn.poweredBy'),
    ];
    Share.share({ message: lines.join('\n'), title: t('txn.receiptTitle') });
  };

  const canSplitBill =
    transaction.direction === 'DEBIT' && transaction.status === 'COMPLETED';

  return (
    <ScreenContainer edges={['left', 'right']}>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={ZoomIn.duration(400).delay(60)} style={{ alignItems: 'center', gap: Spacing.two }}>
        <CategoryIcon category={transaction.category} />
        <ThemedText type="title" style={{ fontSize: 34, lineHeight: 40 }}>
          {formatSignedMoney(transaction.amount)}
        </ThemedText>
        <Pill label={statusLabel} tone={STATUS_TONE[transaction.status]} />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(160)}>
      <Surface style={{ gap: Spacing.three }}>
        <DetailRow label={t('txn.to')} value={transaction.title} />
        {transaction.subtitle ? <DetailRow label={t('txn.description')} value={transaction.subtitle} /> : null}
        <Divider />
        <DetailRow label={t('txn.date')} value={formatDayLabel(transaction.occurredAt)} />
        <DetailRow label={t('txn.time')} value={formatTime(transaction.occurredAt)} />
        <Divider />
        <DetailRow label={t('common.amount')} value={formatMoney(transaction.amount)} />
        <DetailRow label={t('txn.id')} value={transaction.id} />
      </Surface>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(240)}>
      <Button label={t('txn.shareReceipt')} variant="secondary" onPress={handleShareReceipt} />
      {canSplitBill ? (
        <Button
          label={t('txn.splitBill')}
          variant="ghost"
          onPress={() =>
            router.push({
              pathname: '/split-bill' as never,
              params: {
                prefillAmount: String(Math.abs(transaction.amount.amountInCents)),
                prefillDescription: transaction.title,
              },
            })
          }
        />
      ) : null}
      </Animated.View>
    </ScreenContainer>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.three }}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold" style={{ flexShrink: 1, textAlign: I18nManager.isRTL ? 'left' : 'right' }}>
        {value}
      </ThemedText>
    </View>
  );
}
