import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney, money } from '@/types/money';
import type { Recipient } from '@/types/user';
import { useTranslation } from '@/hooks/use-translation';

export type RequestSuccessScreenProps = {
  payer: Recipient;
  amountInCents: number;
};

export function RequestSuccessScreen({ payer, amountInCents }: RequestSuccessScreenProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();

  return (
    <ScreenContainer scrollable={false}>
      <Animated.View entering={ZoomIn.duration(400)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
        <IconCircle size={72} backgroundColor="primaryMuted">
          <Ionicons name="paper-plane-outline" size={32} color={theme.primary} />
        </IconCircle>

        <ThemedText type="subtitle" style={{ textAlign: 'center' }}>
          {t('request.success')}
        </ThemedText>
        <ThemedText type="default" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          {t('request.successDesc', { name: payer.fullName, amount: formatMoney(money(amountInCents)) })}
        </ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(200)}>
        <Button label={t('common.done')} onPress={() => router.replace('/(app)')} />
      </Animated.View>
    </ScreenContainer>
  );
}
