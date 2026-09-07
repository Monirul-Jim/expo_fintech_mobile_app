import { Redirect, useLocalSearchParams } from 'expo-router';

import { RequestSuccessScreen } from '@/features/request-money/screens/request-success-screen';
import type { Recipient } from '@/types/user';

export default function RequestSuccessRoute() {
  const { payerId, payerName, handle, bankName, amountInCents } = useLocalSearchParams<{
    payerId: string;
    payerName?: string;
    handle?: string;
    bankName?: string;
    amountInCents: string;
  }>();

  const payer: Recipient | undefined =
    payerId && payerName
      ? { id: payerId, fullName: payerName, handle: handle ?? '', bankName: bankName || undefined }
      : undefined;

  if (!payer || !amountInCents) return <Redirect href="/(app)" />;

  return <RequestSuccessScreen payer={payer} amountInCents={Number(amountInCents)} />;
}
