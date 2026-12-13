import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { buildChangePinSchema, type ChangePinFormValues } from '@/features/cards/validation/schemas';
import { useNotify } from '@/hooks/use-notify';
import { useTheme } from '@/hooks/use-theme';
import { hasCardPin, setCardPin, verifyCardPin } from '@/services/card-pin-service';
import { useTranslation } from '@/hooks/use-translation';

export function ChangePinScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const notify = useNotify();
  const [saved, setSaved] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  // null while we check whether a PIN already exists — until then, treat it
  // as "yes" so the current-PIN field can't be skipped by a race.
  const [hasExistingPin, setHasExistingPin] = useState<boolean | null>(null);

  useEffect(() => {
    let isMounted = true;
    hasCardPin()
      .then((result) => {
        if (isMounted) setHasExistingPin(result);
      })
      .catch(() => {
        if (isMounted) setHasExistingPin(true);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const requireCurrentPin = hasExistingPin !== false;
  const isChecking = hasExistingPin === null;

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePinFormValues>({
    resolver: zodResolver(buildChangePinSchema(requireCurrentPin)),
    defaultValues: { currentPin: '', pin: '', confirmPin: '' },
  });

  const onSubmit = async (values: ChangePinFormValues) => {
    setFormError(null);

    if (requireCurrentPin) {
      const isCorrect = await verifyCardPin(values.currentPin).catch(() => false);
      if (!isCorrect) {
        setError('currentPin', { message: 'validation.pinIncorrect' });
        return;
      }
    }

    try {
      await setCardPin(values.pin);
      setSaved(true);
      notify({
        kind: 'security',
        title: t('pin.changedTitle'),
        body: t('pin.changedBody'),
      });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : t('pin.updateError'));
    }
  };

  if (saved) {
    return (
      <ScreenContainer scrollable={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
          <IconCircle size={72} backgroundColor="successMuted">
            <Ionicons name="checkmark" size={36} color={theme.success} />
          </IconCircle>
          <ThemedText type="subtitle">{t('pin.updated')}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
            {t('pin.updatedHint')}
          </ThemedText>
        </View>
        <Button label={t('common.done')} onPress={() => router.back()} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)} style={{ alignItems: 'center', gap: Spacing.two }}>
        <IconCircle size={64} backgroundColor="primaryMuted">
          <Ionicons name="lock-closed-outline" size={28} color={theme.primary} />
        </IconCircle>
        <ThemedText type="subtitle">{requireCurrentPin ? t('cards.changePin') : t('pin.setUp')}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          {requireCurrentPin
            ? t('pin.enterCurrent')
            : t('pin.chooseNew')}
        </ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(140)}>
      <View style={{ gap: Spacing.three }}>
        {requireCurrentPin ? (
          <Controller
            control={control}
            name="currentPin"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label={t('pin.current')}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.currentPin?.message}
                keyboardType="number-pad"
                maxLength={4}
                secureTextEntry
                editable={!isChecking}
                style={{ textAlign: 'center', letterSpacing: 8, fontSize: 20 }}
              />
            )}
          />
        ) : null}

        <Controller
          control={control}
          name="pin"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label={t('pin.new')}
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
              label={t('pin.confirm')}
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
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(260)}>
        {formError ? (
          <ThemedText type="small" themeColor="danger">
            {formError}
          </ThemedText>
        ) : null}
        <Button
          label={t('pin.update')}
          onPress={handleSubmit(onSubmit)}
          loading={isSubmitting || isChecking}
          disabled={isChecking}
        />
      </Animated.View>
    </ScreenContainer>
  );
}
