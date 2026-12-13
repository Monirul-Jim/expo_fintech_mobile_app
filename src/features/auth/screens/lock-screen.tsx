import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { unlockApp } from '@/redux/feature/securitySlice';
import { useAppDispatch } from '@/redux/hooks';
import { getAuthErrorMessage, signOutUser } from '@/services/auth-service';
import {
  authenticateWithBiometrics,
  biometricLabel,
  getBiometricAvailability,
  type BiometricKind,
} from '@/services/biometric-auth';
import { useTranslation } from '@/hooks/use-translation';

export function LockScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const [kind, setKind] = useState<BiometricKind>('generic');
  const [isAvailable, setIsAvailable] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const promptUnlock = async () => {
    setIsAuthenticating(true);
    setError(null);

    const availability = await getBiometricAvailability();
    setKind(availability.kind);
    setIsAvailable(availability.isAvailable);

    if (!availability.isAvailable) {
      setIsAuthenticating(false);
      setError(t('lock.notSetUp'));
      return;
    }

    const success = await authenticateWithBiometrics(t('lock.prompt'));
    setIsAuthenticating(false);

    if (success) {
      dispatch(unlockApp());
    } else {
      setError(t('lock.failed'));
    }
  };

  useEffect(() => {
    // Only auto-prompt once, when the lock screen first mounts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    promptUnlock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ScreenContainer scrollable={false}>
      <Animated.View entering={ZoomIn.duration(400)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
        <IconCircle size={72} backgroundColor="primaryMuted">
          <Ionicons
            name={kind === 'face' ? 'scan-outline' : 'finger-print-outline'}
            size={34}
            color={theme.primary}
          />
        </IconCircle>

        <ThemedText type="subtitle">{t('lock.title')}</ThemedText>
        <ThemedText type="default" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          {isAvailable
            ? t('lock.unlockContinue', { method: biometricLabel(kind) })
            : t('lock.unavailable')}
        </ThemedText>

        {error ? (
          <ThemedText type="small" themeColor="danger">
            {error}
          </ThemedText>
        ) : null}
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(200)} style={{ gap: Spacing.two }}>
        <Button
          label={t('lock.unlockWith', { method: biometricLabel(kind) })}
          onPress={promptUnlock}
          loading={isAuthenticating}
        />
        <Button
          label={t('profile.logout')}
          variant="ghost"
          onPress={() => {
            signOutUser().catch((signOutError) => setError(getAuthErrorMessage(signOutError)));
          }}
        />
      </Animated.View>
    </ScreenContainer>
  );
}
