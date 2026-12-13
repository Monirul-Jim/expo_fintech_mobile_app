import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useNotify } from '@/hooks/use-notify';
import { useTheme } from '@/hooks/use-theme';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { addPocket } from '@/redux/feature/pocketsSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { createPocket } from '@/services/pocket-service';
import type { Pocket } from '@/types/pocket';
import { useTranslation } from '@/hooks/use-translation';

const ICON_OPTIONS: { icon: keyof typeof Ionicons.glyphMap; color: Pocket['color'] }[] = [
  { icon: 'airplane-outline', color: 'primary' },
  { icon: 'home-outline', color: 'success' },
  { icon: 'car-sport-outline', color: 'warning' },
  { icon: 'medkit-outline', color: 'danger' },
  { icon: 'gift-outline', color: 'primary' },
  { icon: 'school-outline', color: 'success' },
];

export function CreatePocketScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const notify = useNotify();
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [selected, setSelected] = useState(0);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canCreate = name.trim().length > 0 && !isCreating;

  const handleCreate = async () => {
    if (!user) return;
    const option = ICON_OPTIONS[selected];
    const targetCents = goal ? Math.round(parseFloat(goal) * 100) : undefined;

    setIsCreating(true);
    setError(null);
    try {
      const pocket = await createPocket(user.id, {
        name: name.trim(),
        icon: option.icon,
        color: option.color,
        targetCents,
      });
      dispatch(addPocket(pocket));
      router.back();
      notify({
        kind: 'transaction',
        title: t('pockets.createdTitle'),
        body: t('pockets.createdBody', { name: pocket.name }),
      });
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : t('pockets.createError'));
      setIsCreating(false);
    }
  };

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)}>
        <ThemedText type="subtitle">{t('pockets.new')}</ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(140)}>
      <TextField label={t('pockets.name')} placeholder={t('pockets.namePlaceholder')} value={name} onChangeText={setName} />
      <TextField
        label={t('pockets.goal')}
        placeholder="1000"
        value={goal}
        onChangeText={setGoal}
        keyboardType="decimal-pad"
      />

      <View style={{ gap: Spacing.two }}>
        <ThemedText type="smallBold">{t('pockets.chooseIcon')}</ThemedText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three }}>
          {ICON_OPTIONS.map((option, index) => {
            const active = selected === index;
            return (
              <Pressable key={index} onPress={() => setSelected(index)}>
                <IconCircle
                  size={48}
                  backgroundColor={active ? 'primary' : 'backgroundElement'}>
                  <Ionicons name={option.icon} size={22} color={active ? theme.onPrimary : theme.text} />
                </IconCircle>
              </Pressable>
            );
          })}
        </View>
      </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(260)}>
        {error ? (
          <ThemedText type="small" themeColor="danger">
            {error}
          </ThemedText>
        ) : null}
        <Button label={t('pockets.create')} onPress={handleCreate} loading={isCreating} disabled={!canCreate} />
      </Animated.View>
    </ScreenContainer>
  );
}
