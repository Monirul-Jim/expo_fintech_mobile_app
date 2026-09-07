import { Redirect, useLocalSearchParams } from 'expo-router';

import { RequestAmountScreen } from '@/features/request-money/screens/request-amount-screen';
import type { Recipient } from '@/types/user';

export default function RequestAmountRoute() {
  const { payerId, payerName, accountNumber, bankName } = useLocalSearchParams<{
    payerId: string;
    payerName?: string;
    accountNumber?: string;
    bankName?: string;
  }>();

  const payer: Recipient | undefined =
    payerId && payerName
      ? {
          id: payerId,
          fullName: payerName,
          handle: accountNumber ? `Acc •••• ${accountNumber.slice(-4)}` : '',
          bankName: bankName || undefined,
        }
      : undefined;

  if (!payer) return <Redirect href="/request-money" />;

  return <RequestAmountScreen payer={payer} />;
}
