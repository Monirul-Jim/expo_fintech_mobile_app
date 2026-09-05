import { Redirect, useLocalSearchParams } from 'expo-router';

import { getTransactionById } from '@/features/transactions/mock/transactions';
import { TransactionDetailScreen } from '@/features/transactions/screens/transaction-detail-screen';

export default function TransactionDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const transaction = getTransactionById(id);

  if (!transaction) return <Redirect href="/(app)/activity" />;

  return <TransactionDetailScreen transaction={transaction} />;
}
