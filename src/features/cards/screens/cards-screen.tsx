import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Switch } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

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

export function CardsScreen() {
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
        title: next ? 'Card frozen' : 'Card unfrozen',
        body: next ? 'No new transactions will be approved.' : 'Your card can be used again.',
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
        <ThemedText type="subtitle">Cards</ThemedText>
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
          title="Freeze card"
          subtitle={
            wallet.isReportedLost
              ? 'Reported lost or stolen — undo it in Report card'
              : 'Temporarily block new transactions'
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
          title="Add to Apple / Google Wallet"
          subtitle="Pay with your phone"
          trailing={<Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />}
          onPress={() => router.push('/add-to-wallet')}
        />
      </Surface>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(260)}>
      <Surface style={{ gap: 0 }}>
        <CardSettingRow
          icon="lock-closed-outline"
          title="Change PIN"
          onPress={() => router.push('/change-pin')}
        />
        <CardSettingRow
          icon={revealed ? 'eye-off-outline' : 'eye-outline'}
          title={revealed ? 'Hide card details' : 'Show card details'}
          onPress={() => setRevealed((current) => !current)}
        />
        <CardSettingRow
          icon="options-outline"
          title="Spending limits"
          onPress={() => router.push('/spending-limits')}
        />
        <CardSettingRow
          icon="close-circle-outline"
          title="Report lost or stolen"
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
      trailing={<Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />}
      onPress={onPress}
    />
  );
}
