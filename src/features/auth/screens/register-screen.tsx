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
import { registerSchema, type RegisterFormValues } from '@/features/auth/validation/schemas';
import { useTheme } from '@/hooks/use-theme';
import { setUser } from '@/redux/feature/authSlice';
import { useAppDispatch } from '@/redux/hooks';

export function RegisterScreen() {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    // No backend yet — the API phase wires this to a real signup request.
    await new Promise((resolve) => setTimeout(resolve, 400));
    dispatch(
      setUser({
        user: {
          id: 'user_local',
          fullName: values.fullName,
          email: values.email,
          phone: '',
        },
      }),
    );
    // No router.replace here — the root layout automatically shows the KYC
    // gate for a signed-in user who hasn't completed onboarding yet.
  };

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
        <Ionicons name="chevron-back" size={24} color={theme.text} />
      </Pressable>

      <View style={{ gap: Spacing.two }}>
        <IconCircle size={56} backgroundColor="primaryMuted">
          <Ionicons name="person-add-outline" size={24} color={theme.primary} />
        </IconCircle>
        <ThemedText type="title" style={{ fontSize: 32, lineHeight: 38 }}>
          Create account
        </ThemedText>
        <ThemedText type="default" themeColor="textSecondary">
          Open a NexaPay wallet in minutes
        </ThemedText>
      </View>

      <View style={{ gap: Spacing.three }}>
        <Controller
          control={control}
          name="fullName"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label="Full name"
              placeholder="Jane Doe"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.fullName?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label="Email"
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.email?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label="Password"
              placeholder="••••••••"
              secureTextEntry={!showPassword}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.password?.message}
              helperText={errors.password ? undefined : 'At least 8 characters'}
              rightAccessory={
                <Pressable onPress={() => setShowPassword((current) => !current)} hitSlop={8}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={theme.textSecondary}
                  />
                </Pressable>
              }
            />
          )}
        />

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label="Confirm password"
              placeholder="••••••••"
              secureTextEntry={!showPassword}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.confirmPassword?.message}
            />
          )}
        />
      </View>

      <Button label="Create account" onPress={handleSubmit(onSubmit)} loading={isSubmitting} />

      <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
        By continuing you agree to NexaPay&apos;s Terms & Privacy Policy
      </ThemedText>

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: Spacing.one }}>
        <ThemedText type="small" themeColor="textSecondary">
          Already have an account?
        </ThemedText>
        <ThemedText type="linkPrimary" onPress={() => router.push('/login')}>
          Log in
        </ThemedText>
      </View>
    </ScreenContainer>
  );
}
