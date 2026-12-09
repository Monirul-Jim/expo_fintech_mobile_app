import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, Share, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { Pill, type PillTone } from '@/components/ui/pill';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney, formatSignedMoney } from '@/types/money';
import type { Transaction, TransactionStatus } from '@/types/transaction';
import { formatDayLabel, formatTime } from '@/utils/date';

import { CategoryIcon } from '../components/category-icon';

const STATUS_TONE: Record<TransactionStatus, PillTone> = {
  COMPLETED: 'success',
  PENDING: 'warning',
  FAILED: 'danger',
  REVERSED: 'primary',
};

export function TransactionDetailScreen({ transaction }: { transaction: Transaction }) {
  const router = useRouter();
  const theme = useTheme();

  const handleShareReceipt = () => {
    const lines = [
      '━━━━━━━━━━━━━━━━━━━━━━',
      '       NexaPay Receipt       ',
      '━━━━━━━━━━━━━━━━━━━━━━',
      `📋 ${transaction.title}`,
      `💰 Amount: ${formatSignedMoney(transaction.amount)}`,
      `📅 Date: ${formatDayLabel(transaction.occurredAt)}`,
      `🕐 Time: ${formatTime(transaction.occurredAt)}`,
      `🏷️  Category: ${transaction.category}`,
      `✅ Status: ${transaction.status}`,
      `🔑 ID: ${transaction.id}`,
      '━━━━━━━━━━━━━━━━━━━━━━',
      'Powered by NexaPay',
    ];
    Share.share({ message: lines.join('\n'), title: 'NexaPay Receipt' });
  };

  const canSplitBill =
    transaction.direction === 'DEBIT' && transaction.status === 'COMPLETED';

  return (
    <ScreenContainer edges={['left', 'right']}>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={ZoomIn.duration(400).delay(60)} style={{ alignItems: 'center', gap: Spacing.two }}>
        <CategoryIcon category={transaction.category} />
        <ThemedText type="title" style={{ fontSize: 34, lineHeight: 40 }}>
          {formatSignedMoney(transaction.amount)}
        </ThemedText>
        <Pill label={transaction.status} tone={STATUS_TONE[transaction.status]} />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(160)}>
      <Surface style={{ gap: Spacing.three }}>
        <DetailRow label="To" value={transaction.title} />
        {transaction.subtitle ? <DetailRow label="Description" value={transaction.subtitle} /> : null}
        <Divider />
        <DetailRow label="Date" value={formatDayLabel(transaction.occurredAt)} />
        <DetailRow label="Time" value={formatTime(transaction.occurredAt)} />
        <Divider />
        <DetailRow label="Amount" value={formatMoney(transaction.amount)} />
        <DetailRow label="Transaction ID" value={transaction.id} />
      </Surface>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(240)}>
      <Button label="Share receipt" variant="secondary" onPress={handleShareReceipt} />
      {canSplitBill ? (
        <Button
          label="Split this bill"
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
      <ThemedText type="smallBold" style={{ flexShrink: 1, textAlign: 'right' }}>
        {value}
      </ThemedText>
    </View>
  );
}
