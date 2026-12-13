import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { KycDocumentCapture } from '@/features/auth/components/kyc-document-capture';
import { KycFaceCapture } from '@/features/auth/components/kyc-face-capture';
import { useTheme } from '@/hooks/use-theme';
import { completeOnboarding, selectCurrentUser } from '@/redux/feature/authSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { getAuthErrorMessage, markKycCompleted } from '@/services/auth-service';
import { submitKycVerification, type FaceCaptures } from '@/services/kyc-service';
import { useTranslation } from '@/hooks/use-translation';
import type { TranslationKey } from '@/i18n';

type Stage = 'intro' | 'document' | 'face' | 'submitting' | 'approved' | 'error';

const INTRO_STEPS: { title: TranslationKey; subtitle: TranslationKey; icon: keyof typeof Ionicons.glyphMap }[] = [
  { title: 'kyc.step1', subtitle: 'kyc.step1Hint', icon: 'person-outline' },
  { title: 'kyc.step2', subtitle: 'kyc.step2Hint', icon: 'card-outline' },
  { title: 'kyc.step3', subtitle: 'kyc.step3Hint', icon: 'camera-outline' },
];

const VERIFIED_ITEMS = ['Personal details confirmed', 'ID document verified', 'Face verification passed'];

export function KycScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const user = useAppSelector(selectCurrentUser);

  const [stage, setStage] = useState<Stage>('intro');
  const [documentUri, setDocumentUri] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const submit = async (faces: FaceCaptures) => {
    if (!user || !documentUri) return;
    setStage('submitting');
    try {
      await submitKycVerification(user.id, { documentUri, faces });
      await markKycCompleted();
      setStage('approved');
    } catch (error) {
      setSubmitError(getAuthErrorMessage(error as Error));
      setStage('error');
    }
  };

  if (stage === 'document') {
    return (
      <ScreenContainer scrollable={false}>
        <ThemedText type="subtitle" style={{ fontSize: 24, lineHeight: 30 }}>
          {t('kyc.step2')}
        </ThemedText>
        <KycDocumentCapture
          onCaptured={(uri) => {
            setDocumentUri(uri);
            setStage('face');
          }}
        />
      </ScreenContainer>
    );
  }

  if (stage === 'face') {
    return (
      <ScreenContainer scrollable={false}>
        <ThemedText type="subtitle" style={{ fontSize: 24, lineHeight: 30 }}>
          {t('kyc.faceTitle')}
        </ThemedText>
        <KycFaceCapture onCaptured={submit} />
      </ScreenContainer>
    );
  }

  if (stage === 'submitting') {
    return (
      <ScreenContainer scrollable={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
          <IconCircle size={72} backgroundColor="primaryMuted">
            <Ionicons name="hourglass-outline" size={32} color={theme.primary} />
          </IconCircle>
          <ThemedText type="subtitle">{t('kyc.verifying')}</ThemedText>
          <ThemedText type="default" themeColor="textSecondary" style={{ textAlign: 'center' }}>
            {t('kyc.uploading')}
          </ThemedText>
        </View>
      </ScreenContainer>
    );
  }

  if (stage === 'error') {
    return (
      <ScreenContainer scrollable={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
          <IconCircle size={72} backgroundColor="dangerMuted">
            <Ionicons name="close" size={36} color={theme.danger} />
          </IconCircle>
          <ThemedText type="subtitle">{t('kyc.failed')}</ThemedText>
          <ThemedText type="default" themeColor="textSecondary" style={{ textAlign: 'center' }}>
            {submitError}
          </ThemedText>
        </View>
        <Button label={t('kyc.tryAgain')} onPress={() => setStage('document')} />
      </ScreenContainer>
    );
  }

  if (stage === 'approved') {
    return (
      <ScreenContainer scrollable={false}>
        <View style={{ flex: 1, justifyContent: 'center', gap: Spacing.four }}>
          <Animated.View entering={FadeIn.duration(400)} style={{ alignItems: 'center', gap: Spacing.two }}>
            <IconCircle size={72} backgroundColor="successMuted">
              <Ionicons name="checkmark" size={36} color={theme.success} />
            </IconCircle>
            <ThemedText type="subtitle">{t('kyc.verified')}</ThemedText>
            <ThemedText type="default" themeColor="textSecondary" style={{ textAlign: 'center' }}>
              {t('kyc.walletReady')}
            </ThemedText>
          </Animated.View>

          <Surface padded={false} style={{ paddingHorizontal: Spacing.three }}>
            {VERIFIED_ITEMS.map((item, index) => (
              <Animated.View
                key={item}
                entering={FadeInDown.delay(300 + index * 150).duration(350)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: Spacing.three,
                  paddingVertical: Spacing.two + 2,
                }}>
                <IconCircle size={36} backgroundColor="successMuted">
                  <Ionicons name="checkmark" size={18} color={theme.success} />
                </IconCircle>
                <ThemedText type="default" style={{ flex: 1 }}>
                  {item}
                </ThemedText>
              </Animated.View>
            ))}
          </Surface>
        </View>

        <Button
          label={t('kyc.toHome')}
          onPress={() => {
            dispatch(completeOnboarding());
            router.replace('/(app)');
          }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)} style={{ gap: Spacing.one }}>
        <ThemedText type="title" style={{ fontSize: 32, lineHeight: 38 }}>
          {t('kyc.verifyTitle')}
        </ThemedText>
        <ThemedText type="default" themeColor="textSecondary">
          {t('kyc.verifyHint')}
        </ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(100)}>
      <Surface padded={false} style={{ paddingHorizontal: Spacing.three }}>
        {INTRO_STEPS.map((item) => (
          <View
            key={item.title}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: Spacing.three,
              paddingVertical: Spacing.two + 2,
            }}>
            <IconCircle backgroundColor="primaryMuted">
              <Ionicons name={item.icon} size={20} color={theme.primary} />
            </IconCircle>
            <View style={{ flex: 1, gap: 2 }}>
              <ThemedText type="default">{item.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {item.subtitle}
              </ThemedText>
            </View>
          </View>
        ))}
      </Surface>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(260)}>
        <Button label={t('kyc.start')} onPress={() => setStage('document')} />
      </Animated.View>
    </ScreenContainer>
  );
}
