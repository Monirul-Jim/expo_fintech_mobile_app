import { Redirect, useLocalSearchParams } from 'expo-router';

import { ReviewScreen } from '@/features/send-money/screens/review-screen';
import type { Recipient } from '@/types/user';

export default function ReviewRoute() {
  const { recipientId, recipientName, handle, bankName, amountInCents } = useLocalSearchParams<{
    recipientId: string;
    recipientName?: string;
    handle?: string;
    bankName?: string;
    amountInCents: string;
  }>();

  const recipient: Recipient | undefined =
    recipientId && recipientName
      ? { id: recipientId, fullName: recipientName, handle: handle ?? '', bankName: bankName || undefined }
      : undefined;

  if (!recipient || !amountInCents) return <Redirect href="/send-money" />;

  return <ReviewScreen recipient={recipient} amountInCents={Number(amountInCents)} />;
}
