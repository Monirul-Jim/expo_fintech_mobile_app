import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { credit } from '@/redux/feature/walletSlice';
import { selectBankAccounts } from '@/redux/feature/bankAccountsSlice';
import { selectPrimaryCard } from '@/redux/feature/cardsSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { topUpWallet } from '@/services/wallet-service';
import { formatMoney, money } from '@/types/money';
import { useTranslation } from '@/hooks/use-translation';

export type TopUpReviewScreenProps = {
  sourceId: string;
  amountInCents: number;
};

export function TopUpReviewScreen({ sourceId, amountInCents }: TopUpReviewScreenProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const bankAccounts = useAppSelector(selectBankAccounts);
  const card = useAppSelector(selectPrimaryCard);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const amount = money(amountInCents);

  const bankAccount = bankAccounts.find((account) => account.id === sourceId);
  const sourceLabel = bankAccount
    ? `${bankAccount.bankName} •••• ${bankAccount.accountLast4}`
    : card.id === sourceId
      ? `${t('topup.cardTitle', { network: card.network })} •••• ${card.last4}`
      : t('topup.source');

  const handleConfirm = async () => {
    if (!user) return;
    setIsSubmitting(true);
    setError(null);

    try {
      await topUpWallet(amountInCents);
      dispatch(credit(amountInCents));
      router.replace({ pathname: '/top-up/success', params: { amountInCents: String(amountInCents) } });
    } catch (topUpError) {
      setError(topUpError instanceof Error ? topUpError.message : t('topup.error'));
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <ThemedText type="subtitle">{t('topup.reviewTitle')}</ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(80)} style={{ alignItems: 'center', gap: Spacing.two }}>
        <ThemedText type="title" style={{ fontSize: 34, lineHeight: 40 }}>
          {formatMoney(amount)}
        </ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(160)}>
      <Surface style={{ gap: Spacing.three }}>
        <DetailRow label={t('topup.from')} value={sourceLabel} />
        <Divider />
        <DetailRow label={t('common.amount')} value={formatMoney(amount)} />
        <Divider />
        <DetailRow label={t('common.fee')} value={t('common.free')} />
      </Surface>
      </Animated.View>

      {error ? (
        <ThemedText type="small" themeColor="danger">
          {error}
        </ThemedText>
      ) : null}

      <Animated.View entering={FadeInDown.duration(400).delay(260)}>
        <Button label={t('common.confirm')} onPress={handleConfirm} loading={isSubmitting} disabled={isSubmitting} />
      </Animated.View>
    </ScreenContainer>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold">{value}</ThemedText>
    </View>
  );
}
