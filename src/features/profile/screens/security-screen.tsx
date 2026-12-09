import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Switch, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { useTheme } from '@/hooks/use-theme';
import { selectSecurity, setBiometricEnabled, unlockApp } from '@/redux/feature/securitySlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  authenticateWithBiometrics,
  biometricLabel,
  getBiometricAvailability,
  type BiometricKind,
} from '@/services/biometric-auth';
import { setBiometricLockEnabled } from '@/services/biometric-preference';

export function SecurityScreen() {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { biometricEnabled } = useAppSelector(selectSecurity);

  const [kind, setKind] = useState<BiometricKind>('generic');
  const [isAvailable, setIsAvailable] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getBiometricAvailability().then((availability) => {
      setKind(availability.kind);
      setIsAvailable(availability.isAvailable);
    });
  }, []);

  const handleToggle = async (nextValue: boolean) => {
    setError(null);

    if (!isAvailable) {
      setError('Set up Face ID or a fingerprint in your device settings first.');
      return;
    }

    setIsBusy(true);
    const success = await authenticateWithBiometrics(
      nextValue ? `Enable ${biometricLabel(kind)} unlock` : `Disable ${biometricLabel(kind)} unlock`,
    );
    setIsBusy(false);

    if (!success) {
      setError('Authentication failed. Please try again.');
      return;
    }

    await setBiometricLockEnabled(nextValue);
    dispatch(setBiometricEnabled(nextValue));
    if (nextValue) {
      // The user just proved their identity — don't immediately re-lock them out.
      dispatch(unlockApp());
    }
  };

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)}>
        <ThemedText type="subtitle">Security</ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(140)}>
      <Surface>
        <ListRow
          leading={
            <IconCircle backgroundColor="primaryMuted">
              <Ionicons
                name={kind === 'face' ? 'scan-outline' : 'finger-print-outline'}
                size={20}
                color={theme.primary}
              />
            </IconCircle>
          }
          title={`Unlock with ${biometricLabel(kind)}`}
          subtitle={isAvailable ? 'Require biometrics to open NexaPay' : 'Not set up on this device'}
          trailing={
            <Switch
              value={biometricEnabled}
              onValueChange={handleToggle}
              disabled={isBusy || !isAvailable}
            />
          }
        />
      </Surface>
      </Animated.View>

      {error ? (
        <View>
          <ThemedText type="small" themeColor="danger">
            {error}
          </ThemedText>
        </View>
      ) : null}
    </ScreenContainer>
  );
}
