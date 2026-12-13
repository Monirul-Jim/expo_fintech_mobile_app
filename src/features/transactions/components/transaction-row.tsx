import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ListRow } from '@/components/ui/list-row';
import { Pill } from '@/components/ui/pill';
import { useTheme } from '@/hooks/use-theme';
import { formatSignedMoney } from '@/types/money';
import type { Transaction } from '@/types/transaction';
import { formatTime } from '@/utils/date';

import { CategoryIcon } from './category-icon';
import { useTranslation } from '@/hooks/use-translation';

export type TransactionRowProps = {
  transaction: Transaction;
  onPress?: (transaction: Transaction) => void;
};

export function TransactionRow({ transaction, onPress }: TransactionRowProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const amountColor = transaction.direction === 'CREDIT' ? theme.success : theme.text;

  return (
    <ListRow
      leading={<CategoryIcon category={transaction.category} />}
      title={transaction.title}
      subtitle={transaction.subtitle ?? formatTime(transaction.occurredAt)}
      onPress={onPress ? () => onPress(transaction) : undefined}
      trailing={
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <ThemedText type="smallBold" style={{ color: amountColor }}>
            {formatSignedMoney(transaction.amount)}
          </ThemedText>
          {transaction.status !== 'COMPLETED' ? (
            <Pill
              label={
                transaction.status === 'PENDING' ? t('status.pending') : transaction.status === 'REVERSED' ? t('status.reversed') : t('status.failed')
              }
              tone={transaction.status === 'PENDING' ? 'warning' : transaction.status === 'REVERSED' ? 'primary' : 'danger'}
            />
          ) : null}
        </View>
      }
    />
  );
}
