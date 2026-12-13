import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Spacing } from '@/constants/theme';
import { AmountKeypad } from '@/features/send-money/components/amount-keypad';
import { selectWallet } from '@/redux/feature/walletSlice';
import { useAppSelector } from '@/redux/hooks';
import { formatMoney, money } from '@/types/money';
import type { Recipient } from '@/types/user';
import { useTranslation } from '@/hooks/use-translation';

const MAX_DIGITS = 8;

export function EnterAmountScreen({ recipient }: { recipient: Recipient }) {
  const { t } = useTranslation();
  const router = useRouter();
  const wallet = useAppSelector(selectWallet);
  const [digits, setDigits] = useState('0');

  const amountInCents = Math.round(parseFloat(digits || '0') * 100);
  const exceedsBalance = amountInCents > wallet.balanceInCents;
  const canContinue = amountInCents > 0 && !exceedsBalance;

  const handleKeyPress = (key: string) => {
    if (key === 'del') {
      setDigits((current) => (current.length > 1 ? current.slice(0, -1) : '0'));
      return;
    }
    if (key === '.' && digits.includes('.')) return;

    setDigits((current) => {
      const next = current === '0' && key !== '.' ? key : current + key;
      return next.replace('.', '').length > MAX_DIGITS ? current : next;
    });
  };

  const handleContinue = () => {
    router.push({
      pathname: '/send-money/review',
      params: {
        recipientId: recipient.id,
        recipientName: recipient.fullName,
        handle: recipient.handle,
        bankName: recipient.bankName ?? '',
        amountInCents: String(amountInCents),
      },
    });
  };

  return (
    <ScreenContainer scrollable={false}>
      <Animated.View entering={FadeInDown.duration(400).delay(0)} style={{ alignItems: 'center', gap: Spacing.two }}>
        <Avatar name={recipient.fullName} size={56} />
        <ThemedText type="small" themeColor="textSecondary">
          {t('send.sendingTo')}
        </ThemedText>
        <ThemedText type="smallBold">{recipient.fullName}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {[recipient.handle, recipient.bankName].filter(Boolean).join(' · ')}
        </ThemedText>
      </Animated.View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.one }}>
        <ThemedText type="title" style={{ fontSize: 52, lineHeight: 58 }}>
          ${digits}
        </ThemedText>
        {exceedsBalance ? (
          <ThemedText type="small" themeColor="danger">
            {t('send.exceedsBalance', { amount: formatMoney(money(wallet.balanceInCents)) })}
          </ThemedText>
        ) : null}
      </View>

      <AmountKeypad onKeyPress={handleKeyPress} />

      <Button label={t('common.continue')} onPress={handleContinue} disabled={!canContinue} />
    </ScreenContainer>
  );
}
