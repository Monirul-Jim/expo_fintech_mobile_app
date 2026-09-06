import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import {
  personalInfoSchema,
  type PersonalInfoFormValues,
} from '@/features/profile/validation/schemas';
import { useTheme } from '@/hooks/use-theme';
import { selectCurrentUser, updateUser } from '@/redux/feature/authSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { getAuthErrorMessage, updateProfile } from '@/services/auth-service';

export function PersonalInfoScreen() {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const [saved, setSaved] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PersonalInfoFormValues>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      phone: user?.phone ?? '',
    },
  });

  const onSubmit = async (values: PersonalInfoFormValues) => {
    setSaved(false);
    setFormError(null);
    try {
      await updateProfile(values.fullName, values.phone);
      dispatch(updateUser(values));
      setSaved(true);
    } catch (error) {
      setFormError(getAuthErrorMessage(error as Error));
    }
  };

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
        <Ionicons name="chevron-back" size={24} color={theme.text} />
      </Pressable>

      <ThemedText type="subtitle">Personal information</ThemedText>

      <View style={{ gap: Spacing.three }}>
        <Controller
          control={control}
          name="fullName"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label="Full name"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.fullName?.message}
            />
          )}
        />

        <TextField
          label="Email"
          value={user?.email ?? ''}
          editable={false}
          style={{ color: theme.textSecondary }}
          helperText="Email can't be changed"
          rightAccessory={<Ionicons name="lock-closed-outline" size={16} color={theme.textSecondary} />}
        />

        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label="Phone"
              keyboardType="phone-pad"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.phone?.message}
            />
          )}
        />
      </View>

      {formError ? (
        <ThemedText type="small" themeColor="danger">
          {formError}
        </ThemedText>
      ) : saved ? (
        <ThemedText type="small" themeColor="success">
          Saved
        </ThemedText>
      ) : null}

      <Button label="Save changes" onPress={handleSubmit(onSubmit)} loading={isSubmitting} />
    </ScreenContainer>
  );
}
