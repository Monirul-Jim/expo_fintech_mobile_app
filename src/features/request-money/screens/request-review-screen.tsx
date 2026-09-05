import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { formatMoney, money } from '@/types/money';
import type { Recipient } from '@/types/user';

export type RequestReviewScreenProps = {
  payer: Recipient;
  amountInCents: number;
};

export function RequestReviewScreen({ payer, amountInCents }: RequestReviewScreenProps) {
  const router = useRouter();
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const amount = money(amountInCents);

  const handleSend = () => {
    setIsSubmitting(true);
    // No backend yet — the API phase will replace this with a real request-money call.
    setTimeout(() => {
      router.replace({
        pathname: '/request-money/success',
        params: { payerId: payer.id, amountInCents: String(amountInCents) },
      });
    }, 500);
  };

  return (
    <ScreenContainer>
      <ThemedText type="subtitle">Review request</ThemedText>

      <View style={{ alignItems: 'center', gap: Spacing.two }}>
        <Avatar name={payer.fullName} size={64} />
        <ThemedText type="title" style={{ fontSize: 34, lineHeight: 40 }}>
          {formatMoney(amount)}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          from {payer.fullName} ({payer.handle})
        </ThemedText>
      </View>

      <TextField
        label="Note (optional)"
        placeholder="What's this for?"
        value={note}
        onChangeText={setNote}
      />

      <Button label="Send request" onPress={handleSend} loading={isSubmitting} disabled={isSubmitting} />
    </ScreenContainer>
  );
}
