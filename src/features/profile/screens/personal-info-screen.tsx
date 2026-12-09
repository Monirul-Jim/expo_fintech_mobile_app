import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import {
  personalInfoSchema,
  type PersonalInfoFormValues,
} from '@/features/profile/validation/schemas';
import { useTheme } from '@/hooks/use-theme';
import { selectCurrentUser, updateUser } from '@/redux/feature/authSlice';
import { selectWallet } from '@/redux/feature/walletSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { getAuthErrorMessage, updateProfile } from '@/services/auth-service';

export function PersonalInfoScreen() {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const wallet = useAppSelector(selectWallet);
  const [saved, setSaved] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PersonalInfoFormValues>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      phone: user?.phone ?? '',
      bankName: user?.bankName ?? '',
    },
  });

  const onSubmit = async (values: PersonalInfoFormValues) => {
    setSaved(false);
    setFormError(null);
    try {
      await updateProfile(values.fullName, values.phone, values.bankName ?? '');
      dispatch(updateUser(values));
      setSaved(true);
    } catch (error) {
      setFormError(getAuthErrorMessage(error as Error));
    }
  };

  const copyAccountNumber = async () => {
    await Clipboard.setStringAsync(wallet.accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)}>
        <ThemedText type="subtitle">Personal information</ThemedText>
      </Animated.View>

      {wallet.accountNumber ? (
        <Animated.View entering={FadeInDown.duration(400).delay(120)}>
        <Surface style={{ gap: Spacing.one }}>
          <ThemedText type="small" themeColor="textSecondary">
            Your NexaPay account number
          </ThemedText>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <ThemedText type="title" style={{ fontSize: 22, lineHeight: 28, letterSpacing: 1 }}>
              {wallet.accountNumber}
            </ThemedText>
            <Pressable onPress={copyAccountNumber} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={18} color={theme.primary} />
              <ThemedText type="small" style={{ color: theme.primary }}>
                {copied ? 'Copied' : 'Copy'}
              </ThemedText>
            </Pressable>
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            Share this so others can send you money
          </ThemedText>
        </Surface>
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInDown.duration(400).delay(180)} style={{ gap: Spacing.three }}>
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

        <Controller
          control={control}
          name="bankName"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label="Bank name"
              placeholder="e.g. Chase"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.bankName?.message}
              helperText="Shown to people who look up your account number"
            />
          )}
        />
      </Animated.View>

      {formError ? (
        <ThemedText type="small" themeColor="danger">
          {formError}
        </ThemedText>
      ) : saved ? (
        <ThemedText type="small" themeColor="success">
          Saved
        </ThemedText>
      ) : null}

      <Animated.View entering={FadeInDown.duration(400).delay(280)}>
        <Button label="Save changes" onPress={() => handleSubmit(onSubmit)()} loading={isSubmitting} />
      </Animated.View>
    </ScreenContainer>
  );
}
