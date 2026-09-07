import { Redirect, useLocalSearchParams } from 'expo-router';

import { RequestReviewScreen } from '@/features/request-money/screens/request-review-screen';
import type { Recipient } from '@/types/user';

export default function RequestReviewRoute() {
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

  if (!payer || !amountInCents) return <Redirect href="/request-money" />;

  return <RequestReviewScreen payer={payer} amountInCents={Number(amountInCents)} />;
}
