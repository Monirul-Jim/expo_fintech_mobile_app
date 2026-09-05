import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { changePinSchema, type ChangePinFormValues } from '@/features/cards/validation/schemas';
import { useTheme } from '@/hooks/use-theme';

export function ChangePinScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [saved, setSaved] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ChangePinFormValues>({
    resolver: zodResolver(changePinSchema),
    defaultValues: { pin: '', confirmPin: '' },
  });

  const onSubmit = async () => {
    // No backend yet — the API phase wires this to a real card-PIN update.
    await new Promise((resolve) => setTimeout(resolve, 500));
    setSaved(true);
  };

  if (saved) {
    return (
      <ScreenContainer scrollable={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
          <IconCircle size={72} backgroundColor="successMuted">
            <Ionicons name="checkmark" size={36} color={theme.success} />
          </IconCircle>
          <ThemedText type="subtitle">PIN updated</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
            Use your new PIN next time you pay in store or at an ATM
          </ThemedText>
        </View>
        <Button label="Done" onPress={() => router.back()} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
        <Ionicons name="chevron-back" size={24} color={theme.text} />
      </Pressable>

      <View style={{ alignItems: 'center', gap: Spacing.two }}>
        <IconCircle size={64} backgroundColor="primaryMuted">
          <Ionicons name="lock-closed-outline" size={28} color={theme.primary} />
        </IconCircle>
        <ThemedText type="subtitle">Change PIN</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          Choose a 4-digit PIN you&apos;ll remember
        </ThemedText>
      </View>

      <View style={{ gap: Spacing.three }}>
        <Controller
          control={control}
          name="pin"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label="New PIN"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.pin?.message}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              style={{ textAlign: 'center', letterSpacing: 8, fontSize: 20 }}
            />
          )}
        />

        <Controller
          control={control}
          name="confirmPin"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label="Confirm PIN"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.confirmPin?.message}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              style={{ textAlign: 'center', letterSpacing: 8, fontSize: 20 }}
            />
          )}
        />
      </View>

      <Button label="Update PIN" onPress={handleSubmit(onSubmit)} loading={isSubmitting} />
    </ScreenContainer>
  );
}
