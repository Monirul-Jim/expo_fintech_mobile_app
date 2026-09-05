import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { addPocket } from '@/redux/feature/pocketsSlice';
import { useAppDispatch } from '@/redux/hooks';
import type { Pocket } from '@/types/pocket';

const ICON_OPTIONS: { icon: keyof typeof Ionicons.glyphMap; color: Pocket['color'] }[] = [
  { icon: 'airplane-outline', color: 'primary' },
  { icon: 'home-outline', color: 'success' },
  { icon: 'car-sport-outline', color: 'warning' },
  { icon: 'medkit-outline', color: 'danger' },
  { icon: 'gift-outline', color: 'primary' },
  { icon: 'school-outline', color: 'success' },
];

export function CreatePocketScreen() {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [selected, setSelected] = useState(0);

  const canCreate = name.trim().length > 0;

  const handleCreate = () => {
    const option = ICON_OPTIONS[selected];
    const targetCents = goal ? Math.round(parseFloat(goal) * 100) : undefined;

    dispatch(
      addPocket({
        id: `pocket_${Date.now()}`,
        name: name.trim(),
        icon: option.icon,
        color: option.color,
        savedCents: 0,
        targetCents,
      }),
    );
    router.back();
  };

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
        <Ionicons name="chevron-back" size={24} color={theme.text} />
      </Pressable>

      <ThemedText type="subtitle">New pocket</ThemedText>

      <TextField label="Name" placeholder="e.g. New laptop" value={name} onChangeText={setName} />
      <TextField
        label="Savings goal (optional)"
        placeholder="1000"
        value={goal}
        onChangeText={setGoal}
        keyboardType="decimal-pad"
      />

      <View style={{ gap: Spacing.two }}>
        <ThemedText type="smallBold">Choose an icon</ThemedText>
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

      <Button label="Create pocket" onPress={handleCreate} disabled={!canCreate} />
    </ScreenContainer>
  );
}
