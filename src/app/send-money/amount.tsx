import { Redirect, useLocalSearchParams } from 'expo-router';

import { EnterAmountScreen } from '@/features/send-money/screens/enter-amount-screen';
import type { Recipient } from '@/types/user';

export default function AmountRoute() {
  const { recipientId, recipientName, accountNumber, bankName } = useLocalSearchParams<{
    recipientId: string;
    recipientName?: string;
    accountNumber?: string;
    bankName?: string;
  }>();

  const recipient: Recipient | undefined =
    recipientId && recipientName
      ? {
          id: recipientId,
          fullName: recipientName,
          handle: accountNumber ? `Acc •••• ${accountNumber.slice(-4)}` : '',
          bankName: bankName || undefined,
        }
      : undefined;

  if (!recipient) return <Redirect href="/send-money" />;

  return <EnterAmountScreen recipient={recipient} />;
}
