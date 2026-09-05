import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Switch } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { VirtualCardVisual } from '@/features/cards/components/virtual-card';
import { useTheme } from '@/hooks/use-theme';
import { selectPrimaryCard, setCardStatus } from '@/redux/feature/cardsSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';

export function CardsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const card = useAppSelector(selectPrimaryCard);
  const [revealed, setRevealed] = useState(false);

  const toggleFreeze = () => {
    dispatch(setCardStatus({ id: card.id, status: card.status === 'ACTIVE' ? 'FROZEN' : 'ACTIVE' }));
  };

  return (
    <ScreenContainer>
      <ThemedText type="subtitle">Cards</ThemedText>

      <VirtualCardVisual card={card} revealed={revealed} />

      <Surface style={{ gap: 0 }}>
        <ListRow
          leading={
            <IconCircle backgroundColor="primaryMuted">
              <Ionicons name="snow-outline" size={20} color={theme.primary} />
            </IconCircle>
          }
          title="Freeze card"
          subtitle="Temporarily block new transactions"
          trailing={<Switch value={card.status === 'FROZEN'} onValueChange={toggleFreeze} />}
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
