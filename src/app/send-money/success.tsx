import { Redirect, useLocalSearchParams } from 'expo-router';

import { getRecipientById } from '@/features/send-money/mock/recipients';
import { SuccessScreen } from '@/features/send-money/screens/success-screen';

export default function SuccessRoute() {
  const { recipientId, amountInCents } = useLocalSearchParams<{
    recipientId: string;
    amountInCents: string;
  }>();
  const recipient = getRecipientById(recipientId);

  if (!recipient || !amountInCents) return <Redirect href="/(app)" />;

  return <SuccessScreen recipient={recipient} amountInCents={Number(amountInCents)} />;
}
