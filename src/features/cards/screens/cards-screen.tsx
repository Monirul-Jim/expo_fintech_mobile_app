import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Switch } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { VirtualCardVisual } from '@/features/cards/components/virtual-card';
import { useNotify } from '@/hooks/use-notify';
import { useTheme } from '@/hooks/use-theme';
import { selectPrimaryCard } from '@/redux/feature/cardsSlice';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { setCardFrozenState, selectWallet } from '@/redux/feature/walletSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setCardFrozen } from '@/services/wallet-service';
import { useTranslation } from '@/hooks/use-translation';

export function CardsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const notify = useNotify();
  const user = useAppSelector(selectCurrentUser);
  const wallet = useAppSelector(selectWallet);
  const card = useAppSelector(selectPrimaryCard);
  const [revealed, setRevealed] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  const toggleFreeze = async (next: boolean) => {
    if (!user || isToggling) return;
    setIsToggling(true);
    // Optimistic — the real transaction-blocking check always runs
    // server-side regardless of what the UI shows.
    dispatch(setCardFrozenState({ isFrozen: next, isReportedLost: false }));
    try {
      await setCardFrozen(user.id, next, false);
      notify({
        kind: 'security',
        title: next ? t('cards.frozenTitle') : t('cards.unfrozenTitle'),
        body: next ? t('cards.frozenBody') : t('cards.unfrozenBody'),
      });
    } catch {
      dispatch(setCardFrozenState({ isFrozen: !next, isReportedLost: wallet.isReportedLost }));
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <ThemedText type="subtitle">{t('cards.title')}</ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(80)}>
        <VirtualCardVisual card={card} revealed={revealed} />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(160)}>
      <Surface style={{ gap: 0 }}>
        <ListRow
          leading={
            <IconCircle backgroundColor="primaryMuted">
              <Ionicons name="snow-outline" size={20} color={theme.primary} />
            </IconCircle>
          }
          title={t('cards.freezeCard')}
          subtitle={
            wallet.isReportedLost
              ? t('cards.freezeHintLost')
              : t('cards.freezeHint')
          }
          trailing={
            <Switch
              value={card.status === 'FROZEN'}
              onValueChange={toggleFreeze}
              disabled={wallet.isReportedLost || isToggling}
            />
          }
        />
        <ListRow
          leading={
            <IconCircle backgroundColor="backgroundElement">
              <Ionicons name="phone-portrait-outline" size={20} color={theme.text} />
            </IconCircle>
          }
          title={t('cards.addToWallet')}
          subtitle={t('cards.addToWalletHint')}
          trailing={<DirectionalIcon name="chevron-forward" size={18} color={theme.textSecondary} />}
          onPress={() => router.push('/add-to-wallet')}
        />
      </Surface>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(260)}>
      <Surface style={{ gap: 0 }}>
        <CardSettingRow
          icon="lock-closed-outline"
          title={t('cards.changePin')}
          onPress={() => router.push('/change-pin')}
        />
        <CardSettingRow
          icon={revealed ? 'eye-off-outline' : 'eye-outline'}
          title={revealed ? t('cards.hideDetails') : t('cards.showDetails')}
          onPress={() => setRevealed((current) => !current)}
        />
        <CardSettingRow
          icon="options-outline"
          title={t('cards.spendingLimits')}
          onPress={() => router.push('/spending-limits')}
        />
        <CardSettingRow
          icon="close-circle-outline"
          title={t('cards.reportLost')}
          tone="danger"
          onPress={() => router.push('/report-card')}
        />
      </Surface>
      </Animated.View>
    </ScreenContainer>
  );
}

function CardSettingRow({
  icon,
  title,
  tone,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  tone?: 'danger';
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <ListRow
      leading={
        <IconCircle backgroundColor={tone === 'danger' ? 'dangerMuted' : 'backgroundElement'}>
          <Ionicons name={icon} size={20} color={tone === 'danger' ? theme.danger : theme.text} />
        </IconCircle>
      }
      title={title}
      trailing={<DirectionalIcon name="chevron-forward" size={18} color={theme.textSecondary} />}
      onPress={onPress}
    />
  );
}
