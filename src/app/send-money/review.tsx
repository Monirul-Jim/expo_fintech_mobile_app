import { Redirect, useLocalSearchParams } from 'expo-router';

import { getRecipientById } from '@/features/send-money/mock/recipients';
import { ReviewScreen } from '@/features/send-money/screens/review-screen';

export default function ReviewRoute() {
  const { recipientId, amountInCents } = useLocalSearchParams<{
    recipientId: string;
    amountInCents: string;
  }>();
  const recipient = getRecipientById(recipientId);

  if (!recipient || !amountInCents) return <Redirect href="/send-money" />;

  return <ReviewScreen recipient={recipient} amountInCents={Number(amountInCents)} />;
}
