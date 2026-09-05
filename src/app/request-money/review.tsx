import { Redirect, useLocalSearchParams } from 'expo-router';

import { getRecipientById } from '@/features/send-money/mock/recipients';
import { RequestReviewScreen } from '@/features/request-money/screens/request-review-screen';

export default function RequestReviewRoute() {
  const { payerId, amountInCents } = useLocalSearchParams<{
    payerId: string;
    amountInCents: string;
  }>();
  const payer = getRecipientById(payerId);

  if (!payer || !amountInCents) return <Redirect href="/request-money" />;

  return <RequestReviewScreen payer={payer} amountInCents={Number(amountInCents)} />;
}
