import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { FaceCaptures } from '@/services/kyc-service';
import { useTranslation } from '@/hooks/use-translation';
import type { TranslationKey } from '@/i18n';

type FaceStep = keyof FaceCaptures;

const STEPS: { key: FaceStep; instruction: TranslationKey; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'center', instruction: 'kyc.faceCenter', icon: 'person-outline' },
  { key: 'left', instruction: 'kyc.faceLeft', icon: 'arrow-back-outline' },
  { key: 'right', instruction: 'kyc.faceRight', icon: 'arrow-forward-outline' },
];

const COUNTDOWN_SECONDS = 3;

export function KycFaceCapture({ onCaptured }: { onCaptured: (captures: FaceCaptures) => void }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [isReady, setIsReady] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const cameraRef = useRef<CameraView>(null);
  const capturesRef = useRef<Partial<FaceCaptures>>({});

  const step = STEPS[stepIndex];
  const granted = permission?.granted ?? false;

  useEffect(() => {
    if (!isReady || !granted) return;

    let secondsLeft = COUNTDOWN_SECONDS;
    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout>;

    const tick = async () => {
      setCountdown(secondsLeft);

      if (secondsLeft <= 0) {
        const photo = await cameraRef.current?.takePictureAsync({ quality: 0.6 });
        if (cancelled || !photo?.uri) return;

        const nextCaptures = { ...capturesRef.current, [step.key]: photo.uri };
        capturesRef.current = nextCaptures;
        if (stepIndex < STEPS.length - 1) {
          setStepIndex((current) => current + 1);
        } else {
          onCaptured(nextCaptures as FaceCaptures);
        }
        return;
      }

      secondsLeft -= 1;
      timeoutId = setTimeout(tick, 1000);
    };

    // Deferred so the countdown's first setState happens in a callback, not the effect body.
    timeoutId = setTimeout(tick, 0);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
    // `step` and `onCaptured` are re-derived from `stepIndex` on every render; keying the
    // effect on their identity too would restart the countdown on unrelated parent re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex, isReady, granted]);

  if (!permission) return null;

  if (!permission.granted) {
    return (
      <View style={styles.permissionState}>
        <Ionicons name="camera-reverse-outline" size={40} color={theme.textSecondary} />
        <ThemedText type="default" themeColor="textSecondary" style={styles.centerText}>
          {t('kyc.cameraFace')}
        </ThemedText>
        <Button label={t('kyc.grant')} onPress={requestPermission} />
      </View>
    );
  }

  return (
    <View style={styles.flexColumn}>
      <View style={styles.stepDots}>
        {STEPS.map((item, index) => (
          <View
            key={item.key}
            style={[
              styles.dot,
              {
                backgroundColor: index <= stepIndex ? theme.primary : theme.backgroundElement,
              },
            ]}
          />
        ))}
      </View>

      <View style={styles.cameraWrap}>
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="front"
          onCameraReady={() => setIsReady(true)}
        />
        <View style={styles.ovalOverlay} pointerEvents="none" />
        <View style={styles.countdownBadge} pointerEvents="none">
          <ThemedText type="smallBold" style={{ color: '#FFFFFF' }}>
            {countdown > 0 ? countdown : '📸'}
          </ThemedText>
        </View>
      </View>

      <View style={styles.instructionRow}>
        <Ionicons name={step.icon} size={22} color={theme.primary} />
        <ThemedText type="smallBold">{t(step.instruction)}</ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  permissionState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  centerText: {
    textAlign: 'center',
  },
  flexColumn: {
    flex: 1,
    gap: Spacing.three,
  },
  stepDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cameraWrap: {
    flex: 1,
    borderRadius: Radius.large,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  ovalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    end: 0,
    bottom: 0,
    margin: Spacing.five,
    borderRadius: 999,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.85)',
  },
  countdownBadge: {
    position: 'absolute',
    top: Spacing.three,
    end: Spacing.three,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
});
