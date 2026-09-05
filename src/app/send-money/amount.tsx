import { Redirect, useLocalSearchParams } from 'expo-router';

import { EnterAmountScreen } from '@/features/send-money/screens/enter-amount-screen';
import { getRecipientById } from '@/features/send-money/mock/recipients';

export default function AmountRoute() {
  const { recipientId, recipientName } = useLocalSearchParams<{
    recipientId: string;
    recipientName?: string;
  }>();

  // Falls back to an ad-hoc recipient (e.g. from a scanned QR code) that
  // isn't in the mock contact list.
  const recipient = getRecipientById(recipientId) ??
    (recipientId && recipientName
      ? {
          id: recipientId,
          fullName: recipientName,
          handle: `@${recipientName.toLowerCase().replace(/\s+/g, '')}`,
        }
      : undefined);

  if (!recipient) return <Redirect href="/send-money" />;

  return <EnterAmountScreen recipient={recipient} />;
}
