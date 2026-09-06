import { Redirect, useLocalSearchParams } from 'expo-router';

import { selectAllTransactions } from '@/redux/feature/transactionsSlice';
import { useAppSelector } from '@/redux/hooks';
import { TransactionDetailScreen } from '@/features/transactions/screens/transaction-detail-screen';

export default function TransactionDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const transaction = useAppSelector(selectAllTransactions).find((item) => item.id === id);

  if (!transaction) return <Redirect href="/(app)/activity" />;

  return <TransactionDetailScreen transaction={transaction} />;
}
