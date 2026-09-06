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
import { getAuthErrorMessage, signUpWithEmail } from '@/services/auth-service';
import { showInfo } from '@/utils/alerts';

export function RegisterScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setFormError(null);
    try {
      const { requiresEmailConfirmation } = await signUpWithEmail(
        values.fullName,
        values.email,
        values.password,
      );

      if (requiresEmailConfirmation) {
        showInfo('Check your email', 'We sent you a confirmation link. Log in once you have confirmed your address.');
        router.replace('/login');
        return;
      }
      // The auth-state listener signs the user in; the root layout shows the
      // KYC gate automatically for a signed-in user who hasn't completed it yet.
    } catch (error) {
      setFormError(getAuthErrorMessage(error as Error));
    }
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

      {formError ? (
        <ThemedText type="small" themeColor="danger">
          {formError}
        </ThemedText>
      ) : null}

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
