import { Redirect, useLocalSearchParams } from 'expo-router';

import { getRecipientById } from '@/features/send-money/mock/recipients';
import { RequestAmountScreen } from '@/features/request-money/screens/request-amount-screen';

export default function RequestAmountRoute() {
  const { payerId } = useLocalSearchParams<{ payerId: string }>();
  const payer = getRecipientById(payerId);

  if (!payer) return <Redirect href="/request-money" />;

  return <RequestAmountScreen payer={payer} />;
}
