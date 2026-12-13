import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useNotify } from '@/hooks/use-notify';
import { createMoneyRequest } from '@/services/money-request-service';
import { formatMoney, money } from '@/types/money';
import type { Recipient } from '@/types/user';
import { useTranslation } from '@/hooks/use-translation';

export type RequestReviewScreenProps = {
  payer: Recipient;
  amountInCents: number;
};

export function RequestReviewScreen({ payer, amountInCents }: RequestReviewScreenProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const notify = useNotify();
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const amount = money(amountInCents);

  const handleSend = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      await createMoneyRequest(payer.id, amountInCents, note);
      // create_money_request() already notifies the payer server-side —
      // this confirms it to the requester too.
      notify({
        kind: 'transaction',
        title: t('request.sentTitle'),
        body: t('request.sentBody', { amount: formatMoney(amount), name: payer.fullName }),
      });
      router.replace({
        pathname: '/request-money/success',
        params: {
          payerId: payer.id,
          payerName: payer.fullName,
          handle: payer.handle,
          bankName: payer.bankName ?? '',
          amountInCents: String(amountInCents),
        },
      });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t('request.error'));
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <ThemedText type="subtitle">{t('request.reviewTitle')}</ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(80)} style={{ alignItems: 'center', gap: Spacing.two }}>
        <Avatar name={payer.fullName} size={64} />
        <ThemedText type="title" style={{ fontSize: 34, lineHeight: 40 }}>
          {formatMoney(amount)}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          from {payer.fullName}
          {payer.handle ? ` (${payer.handle})` : ''}
          {payer.bankName ? ` · ${payer.bankName}` : ''}
        </ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(160)}>
        <TextField
          label={t('common.noteOptional')}
          placeholder={t('common.noteHint')}
          value={note}
          onChangeText={setNote}
        />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(240)}>
        {error ? (
          <ThemedText type="small" themeColor="danger">
            {error}
          </ThemedText>
        ) : null}
        <Button label={t('request.sendButton')} onPress={handleSend} loading={isSubmitting} disabled={isSubmitting} />
      </Animated.View>
    </ScreenContainer>
  );
}
