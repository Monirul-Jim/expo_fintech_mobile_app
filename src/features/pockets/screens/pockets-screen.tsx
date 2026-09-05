import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { PocketCard } from '@/features/pockets/components/pocket-card';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectPockets, selectRoundUps, setRoundUpsEnabled } from '@/redux/feature/pocketsSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';

export function PocketsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const pockets = useAppSelector(selectPockets);
  const roundUps = useAppSelector(selectRoundUps);
  const roundUpPocket = pockets.find((pocket) => pocket.id === roundUps.pocketId);

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
        <Ionicons name="chevron-back" size={24} color={theme.text} />
      </Pressable>

      <ThemedText type="subtitle">Pockets</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Set money aside for what matters
      </ThemedText>

      <Surface>
        <ListRow
          leading={
            <IconCircle backgroundColor="successMuted">
              <Ionicons name="sync-outline" size={20} color={theme.success} />
            </IconCircle>
          }
          title="Round up purchases"
          subtitle={
            roundUpPocket
              ? `Spare change goes to ${roundUpPocket.name}`
              : 'Save spare change on every purchase'
          }
          trailing={
            <Switch
              value={roundUps.enabled}
              onValueChange={(value) => {
                dispatch(setRoundUpsEnabled(value));
              }}
            />
          }
        />
      </Surface>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three }}>
        {pockets.map((pocket) => (
          <PocketCard key={pocket.id} pocket={pocket} onPress={() => router.push(`/pockets/${pocket.id}`)} />
        ))}

        <Pressable
          onPress={() => router.push('/pockets/create')}
          style={{
            width: 140,
            padding: Spacing.three,
            borderRadius: 20,
            borderWidth: 1,
            borderStyle: 'dashed',
            borderColor: theme.border,
            alignItems: 'center',
            justifyContent: 'center',
            gap: Spacing.one,
            minHeight: 120,
          }}>
          <IconCircle backgroundColor="backgroundElement">
            <Ionicons name="add" size={20} color={theme.text} />
          </IconCircle>
          <ThemedText type="small" themeColor="textSecondary">
            New pocket
          </ThemedText>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
