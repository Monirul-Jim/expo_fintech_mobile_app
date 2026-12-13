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
import { Divider } from '@/components/ui/divider';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Radius, Spacing } from '@/constants/theme';
import { GoogleSignInButton } from '@/features/auth/components/google-sign-in-button';
import { loginSchema, type LoginFormValues } from '@/features/auth/validation/schemas';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/hooks/use-translation';
import { getAuthErrorMessage, sendEmailOtp, signInWithEmail } from '@/services/auth-service';
import { showComingSoon } from '@/utils/alerts';

export function LoginScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [otpEmail, setOtpEmail] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const handleOtpLogin = async () => {
    const email = otpEmail.trim();
    if (!email) {
      setFormError(t('login.enterEmailFirst'));
      return;
    }
    setIsSendingOtp(true);
    setFormError(null);
    try {
      await sendEmailOtp(email);
      router.push({ pathname: '/(auth)/verify-otp' as never, params: { email } });
    } catch (error) {
      setFormError(getAuthErrorMessage(error as Error));
    } finally {
      setIsSendingOtp(false);
    }
  };

  const onSubmit = async (values: LoginFormValues) => {
    setOtpEmail(values.email);
    setFormError(null);
    try {
      await signInWithEmail(values.email, values.password);
      router.replace('/(app)');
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
          <Ionicons name="lock-closed-outline" size={24} color={theme.primary} />
        </IconCircle>
        <ThemedText type="title" style={{ fontSize: 32, lineHeight: 38 }}>
          {t('login.title')}
        </ThemedText>
        <ThemedText type="default" themeColor="textSecondary">
          {t('login.subtitle')}
        </ThemedText>
      </Animated.View>

      {/* Form */}
      <Animated.View entering={FadeInDown.duration(400).delay(160)} style={{ gap: Spacing.three }}>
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
              onChangeText={(text) => { onChange(text); setOtpEmail(text); }}
              onBlur={onBlur}
              error={errors.email?.message}
            />
          )}
        />

        <View style={{ gap: Spacing.one }}>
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
          <ThemedText
            type="link"
            style={{ alignSelf: 'flex-end', color: theme.primary }}
            onPress={() => showComingSoon(t('login.passwordReset'))}>
            {t('login.forgotPassword')}
          </ThemedText>
        </View>
      </Animated.View>

      {/* Error */}
      {formError ? (
        <Animated.View entering={FadeInDown.duration(300)}>
          <ThemedText type="small" themeColor="danger">{formError}</ThemedText>
        </Animated.View>
      ) : null}

      {/* Primary button */}
      <Animated.View entering={FadeInDown.duration(400).delay(240)}>
        <Button label={t('login.submit')} onPress={() => handleSubmit(onSubmit)()} loading={isSubmitting} />
      </Animated.View>

      {/* Divider */}
      <Animated.View
        entering={FadeInDown.duration(400).delay(300)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
        <Divider style={{ flex: 1 }} />
        <ThemedText type="small" themeColor="textSecondary">{t('login.orContinueWith')}</ThemedText>
        <Divider style={{ flex: 1 }} />
      </Animated.View>

      {/* Social buttons */}
      <Animated.View
        entering={FadeInDown.duration(400).delay(360)}
        style={{ flexDirection: 'row', gap: Spacing.three }}>
        <GoogleSignInButton onError={setFormError} />
        <SocialButton icon="logo-apple" label="Apple" />
        <Pressable
          onPress={handleOtpLogin}
          disabled={isSendingOtp}
          style={({ pressed }) => ({
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: Spacing.two,
            paddingVertical: Spacing.three,
            borderRadius: Radius.large,
            borderWidth: 1,
            borderColor: theme.border,
            opacity: pressed || isSendingOtp ? 0.6 : 1,
          })}>
          <Ionicons name="mail-outline" size={18} color={theme.text} />
          <ThemedText type="small">{isSendingOtp ? '…' : t('login.otp')}</ThemedText>
        </Pressable>
      </Animated.View>

      {/* Sign up link */}
      <Animated.View
        entering={FadeInDown.duration(400).delay(420)}
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.one }}>
        <ThemedText type="small" themeColor="textSecondary">{t('login.noAccount')}</ThemedText>
        <ThemedText type="linkPrimary" onPress={() => router.push('/register')}>{t('login.signUp')}</ThemedText>
      </Animated.View>
    </ScreenContainer>
  );
}

function SocialButton({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <Pressable
      onPress={() => showComingSoon(t('login.socialSignIn', { provider: label }))}
      style={({ pressed }) => ({
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.two,
        paddingVertical: Spacing.three,
        borderRadius: Radius.large,
        borderWidth: 1,
        borderColor: theme.border,
        opacity: pressed ? 0.6 : 1,
      })}>
      <Ionicons name={icon} size={18} color={theme.text} />
      <ThemedText type="small">{label}</ThemedText>
    </Pressable>
  );
}
