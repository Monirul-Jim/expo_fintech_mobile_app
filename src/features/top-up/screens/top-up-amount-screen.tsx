import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { AmountKeypad } from '@/features/send-money/components/amount-keypad';
import { useTranslation } from '@/hooks/use-translation';

const MAX_DIGITS = 8;

export function TopUpAmountScreen({ sourceId }: { sourceId: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [digits, setDigits] = useState('0');

  const amountInCents = Math.round(parseFloat(digits || '0') * 100);
  const canContinue = amountInCents > 0;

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
      pathname: '/top-up/review',
      params: { sourceId, amountInCents: String(amountInCents) },
    });
  };

  return (
    <ScreenContainer scrollable={false}>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          {t('topup.howMuch')}
        </ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(80)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ThemedText type="title" style={{ fontSize: 52, lineHeight: 58 }}>
          ${digits}
        </ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(160)}>
        <AmountKeypad onKeyPress={handleKeyPress} />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(240)}>
        <Button label={t('common.continue')} onPress={handleContinue} disabled={!canContinue} />
      </Animated.View>
    </ScreenContainer>
  );
}
