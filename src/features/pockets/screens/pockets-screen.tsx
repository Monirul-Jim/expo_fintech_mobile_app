import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, Switch, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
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
import type { Pocket } from '@/types/pocket';
import { useTranslation } from '@/hooks/use-translation';

const ADD_TILE = { id: '__add__' } as const;
type GridItem = Pocket | typeof ADD_TILE;

export function PocketsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const pockets = useAppSelector(selectPockets);
  const roundUps = useAppSelector(selectRoundUps);
  const roundUpPocket = pockets.find((pocket) => pocket.id === roundUps.pocketId);

  const gridData: GridItem[] = [...pockets, ADD_TILE];

  return (
    <ScreenContainer scrollable={false}>
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: Spacing.four, paddingBottom: Spacing.six }}
        data={gridData}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ gap: Spacing.three }}
        ListHeaderComponent={
          <View style={{ gap: Spacing.four, paddingBottom: Spacing.four }}>
            <Animated.View entering={FadeInDown.duration(400).delay(0)}>
              <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
                <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
              </Pressable>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(400).delay(60)}>
              <View style={{ gap: Spacing.one }}>
                <ThemedText type="subtitle">{t('pockets.title')}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {t('pockets.hint')}
                </ThemedText>
              </View>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(400).delay(140)}>
            <Surface>
              <ListRow
                leading={
                  <IconCircle backgroundColor="successMuted">
                    <Ionicons name="sync-outline" size={20} color={theme.success} />
                  </IconCircle>
                }
                title={t('pockets.roundUp')}
                subtitle={
                  roundUpPocket
                    ? t('pockets.roundUpTo', { name: roundUpPocket.name })
                    : t('pockets.roundUpHint')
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
            </Animated.View>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: Spacing.three }} />}
        renderItem={({ item }) =>
          item.id === ADD_TILE.id ? (
            <Pressable
              onPress={() => router.push('/pockets/create')}
              style={{
                flex: 1,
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
                {t('pockets.new')}
              </ThemedText>
            </Pressable>
          ) : (
            <PocketCard
              pocket={item as Pocket}
              onPress={() => router.push(`/pockets/${item.id}`)}
              style={{ flex: 1, width: undefined }}
            />
          )
        }
      />
    </ScreenContainer>
  );
}
