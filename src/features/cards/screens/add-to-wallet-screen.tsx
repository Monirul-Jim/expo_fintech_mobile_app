import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Spacing } from '@/constants/theme';
import { VirtualCardVisual } from '@/features/cards/components/virtual-card';
import { selectPrimaryCard } from '@/redux/feature/cardsSlice';
import { useAppSelector } from '@/redux/hooks';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/hooks/use-translation';

type Stage = 'idle' | 'connecting' | 'added';

const WALLET_LABEL = Platform.select({ ios: 'Apple Wallet', android: 'Google Wallet', default: 'digital wallet' });
const WALLET_ICON = Platform.select<keyof typeof Ionicons.glyphMap>({
  ios: 'logo-apple',
  android: 'logo-google',
  default: 'wallet-outline',
});

export function AddToWalletScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const card = useAppSelector(selectPrimaryCard);
  const [stage, setStage] = useState<Stage>('idle');

  const handleAdd = () => {
    setStage('connecting');
    // No backend yet — real wallet provisioning happens via PassKit/Google Wallet APIs.
    setTimeout(() => setStage('added'), 1200);
  };

  if (stage === 'added') {
    return (
      <ScreenContainer scrollable={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
          <IconCircle size={72} backgroundColor="successMuted">
            <Ionicons name="checkmark" size={36} color={theme.success} />
          </IconCircle>
          <ThemedText type="subtitle" style={{ textAlign: 'center' }}>
            {t('wallet.addedTitle', { wallet: WALLET_LABEL })}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
            {t('wallet.addedBody')}
          </ThemedText>
        </View>
        <Button label={t('common.done')} onPress={() => router.back()} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)}>
        <ThemedText type="subtitle">{t('wallet.title', { wallet: WALLET_LABEL })}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {t('wallet.hint', { wallet: WALLET_LABEL })}
        </ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(140)}>
        <VirtualCardVisual card={card} />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(220)} style={{ alignItems: 'center', paddingVertical: Spacing.four }}>
        <Ionicons name="phone-portrait-outline" size={40} color={theme.textSecondary} />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(300)}>
        <Button
          label={t('wallet.title', { wallet: WALLET_LABEL })}
          onPress={handleAdd}
          loading={stage === 'connecting'}
          disabled={stage === 'connecting'}
          icon={<Ionicons name={WALLET_ICON} size={18} color={theme.onPrimary} />}
        />
      </Animated.View>
    </ScreenContainer>
  );
}
