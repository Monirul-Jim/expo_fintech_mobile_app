import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { loginSchema, type LoginFormValues } from '@/features/auth/validation/schemas';
import { useTheme } from '@/hooks/use-theme';
import { completeOnboarding, setUser } from '@/redux/feature/authSlice';
import { useAppDispatch } from '@/redux/hooks';
import { showComingSoon } from '@/utils/alerts';

export function LoginScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    // No backend yet — the API phase wires this to a real auth request.
    await new Promise((resolve) => setTimeout(resolve, 400));
    dispatch(
      setUser({
        user: {
          id: 'user_local',
          fullName: values.email.split('@')[0].replace(/[._]/g, ' '),
          email: values.email,
          phone: '',
        },
      }),
    );
    // Returning users have already completed KYC in a prior session.
    dispatch(completeOnboarding());
    router.replace('/(app)');
  };

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
        <Ionicons name="chevron-back" size={24} color={theme.text} />
      </Pressable>

      <View style={{ gap: Spacing.two }}>
        <IconCircle size={56} backgroundColor="primaryMuted">
          <Ionicons name="lock-closed-outline" size={24} color={theme.primary} />
        </IconCircle>
        <ThemedText type="title" style={{ fontSize: 32, lineHeight: 38 }}>
          Welcome back
        </ThemedText>
        <ThemedText type="default" themeColor="textSecondary">
          Log in to continue to NexaPay
        </ThemedText>
      </View>

      <View style={{ gap: Spacing.three }}>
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

        <View style={{ gap: Spacing.one }}>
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
          <ThemedText
            type="link"
            style={{ alignSelf: 'flex-end', color: theme.primary }}
            onPress={() => showComingSoon('Password reset')}>
            Forgot password?
          </ThemedText>
        </View>
      </View>

      <Button label="Log in" onPress={handleSubmit(onSubmit)} loading={isSubmitting} />

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
        <Divider style={{ flex: 1 }} />
        <ThemedText type="small" themeColor="textSecondary">
          or continue with
        </ThemedText>
        <Divider style={{ flex: 1 }} />
      </View>

      <View style={{ flexDirection: 'row', gap: Spacing.three }}>
        <SocialButton icon="logo-google" label="Google" />
        <SocialButton icon="logo-apple" label="Apple" />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: Spacing.one }}>
        <ThemedText type="small" themeColor="textSecondary">
          Don&apos;t have an account?
        </ThemedText>
        <ThemedText type="linkPrimary" onPress={() => router.push('/register')}>
          Sign up
        </ThemedText>
      </View>
    </ScreenContainer>
  );
}

function SocialButton({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={() => showComingSoon(`${label} sign-in`)}
      style={({ pressed }) => ({
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.two,
        paddingVertical: Spacing.three,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: theme.border,
        opacity: pressed ? 0.6 : 1,
      })}>
      <Ionicons name={icon} size={18} color={theme.text} />
      <ThemedText type="small">{label}</ThemedText>
    </Pressable>
  );
}
