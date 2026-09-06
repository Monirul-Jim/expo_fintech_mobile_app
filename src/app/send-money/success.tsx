import { Redirect, useLocalSearchParams } from 'expo-router';

import { SuccessScreen } from '@/features/send-money/screens/success-screen';
import type { Recipient } from '@/types/user';

export default function SuccessRoute() {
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

  if (!recipient || !amountInCents) return <Redirect href="/(app)" />;

  return <SuccessScreen recipient={recipient} amountInCents={Number(amountInCents)} />;
}
