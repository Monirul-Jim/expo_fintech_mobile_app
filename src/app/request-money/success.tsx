import { Redirect, useLocalSearchParams } from 'expo-router';

import { getRecipientById } from '@/features/send-money/mock/recipients';
import { RequestSuccessScreen } from '@/features/request-money/screens/request-success-screen';

export default function RequestSuccessRoute() {
  const { payerId, amountInCents } = useLocalSearchParams<{
    payerId: string;
    amountInCents: string;
  }>();
  const payer = getRecipientById(payerId);

  if (!payer || !amountInCents) return <Redirect href="/(app)" />;

  return <RequestSuccessScreen payer={payer} amountInCents={Number(amountInCents)} />;
}
