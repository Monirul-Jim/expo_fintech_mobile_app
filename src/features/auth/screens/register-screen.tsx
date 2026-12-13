import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { DirectionalIcon } from '@/components/ui/directional-icon';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { GoogleSignInButton } from '@/features/auth/components/google-sign-in-button';
import { registerSchema, type RegisterFormValues } from '@/features/auth/validation/schemas';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/hooks/use-translation';
import { getAuthErrorMessage, signUpWithEmail } from '@/services/auth-service';
import { showInfo } from '@/utils/alerts';

export function RegisterScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useTranslation();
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
        showInfo(t('register.checkEmailTitle'), t('register.checkEmailMessage'));
        router.replace('/login');
        return;
      }
    } catch (error) {
      setFormError(getAuthErrorMessage(error as Error));
    }
  };

  return (
    <ScreenContainer>
      {/* Back button */}
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      {/* Header */}
      <Animated.View entering={FadeInDown.duration(400).delay(80)} style={{ gap: Spacing.two }}>
        <IconCircle size={56} backgroundColor="primaryMuted">
          <Ionicons name="person-add-outline" size={24} color={theme.primary} />
        </IconCircle>
        <ThemedText type="title" style={{ fontSize: 32, lineHeight: 38 }}>
          {t('register.title')}
        </ThemedText>
        <ThemedText type="default" themeColor="textSecondary">
          {t('register.subtitle')}
        </ThemedText>
      </Animated.View>

      {/* Form */}
      <Animated.View entering={FadeInDown.duration(400).delay(160)} style={{ gap: Spacing.three }}>
        <Controller
          control={control}
          name="fullName"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label={t('register.fullName')}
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
              label={t('login.email')}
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
              label={t('login.password')}
              placeholder="••••••••"
              secureTextEntry={!showPassword}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.password?.message}
              helperText={errors.password ? undefined : t('register.passwordHint')}
              rightAccessory={
                <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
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
              label={t('register.confirmPassword')}
              placeholder="••••••••"
              secureTextEntry={!showPassword}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.confirmPassword?.message}
            />
          )}
        />
      </Animated.View>

      {/* Error */}
      {formError ? (
        <Animated.View entering={FadeInDown.duration(300)}>
          <ThemedText type="small" themeColor="danger">{formError}</ThemedText>
        </Animated.View>
      ) : null}

      {/* Submit */}
      <Animated.View entering={FadeInDown.duration(400).delay(240)}>
        <Button label={t('register.title')} onPress={() => handleSubmit(onSubmit)()} loading={isSubmitting} />
      </Animated.View>

      {/* Google */}
      <Animated.View entering={FadeInDown.duration(400).delay(270)} style={{ flexDirection: 'row' }}>
        <GoogleSignInButton onError={setFormError} />
      </Animated.View>

      {/* Terms */}
      <Animated.View entering={FadeInDown.duration(400).delay(300)}>
        <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          By continuing you agree to NexaPay&apos;s Terms & Privacy Policy
        </ThemedText>
      </Animated.View>

      {/* Log in link */}
      <Animated.View
        entering={FadeInDown.duration(400).delay(360)}
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.one }}>
        <ThemedText type="small" themeColor="textSecondary">Already have an account?</ThemedText>
        <ThemedText type="linkPrimary" onPress={() => router.push('/login')}>Log in</ThemedText>
      </Animated.View>
    </ScreenContainer>
  );
}
