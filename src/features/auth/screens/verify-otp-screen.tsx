import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getAuthErrorMessage, sendEmailOtp, verifyEmailOtp } from '@/services/auth-service';

export function VerifyOtpScreen({ email }: { email: string }) {
  const router = useRouter();
  const theme = useTheme();
  const [code, setCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendLabel, setResendLabel] = useState('Resend code');
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async () => {
    if (code.length !== 6) {
      setError('Please enter the 6-digit code.');
      return;
    }
    setIsVerifying(true);
    setError(null);
    try {
      await verifyEmailOtp(email, code);
      router.replace('/(app)');
    } catch (err) {
      setError(getAuthErrorMessage(err as Error));
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    setError(null);
    try {
      await sendEmailOtp(email);
      setResendLabel('Sent!');
      setTimeout(() => setResendLabel('Resend code'), 2000);
    } catch (err) {
      setError(getAuthErrorMessage(err as Error));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)} style={{ alignSelf: 'flex-start' }}>
        <Ionicons
          name="chevron-back"
          size={24}
          color={theme.text}
          onPress={() => router.back()}
        />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(80)} style={{ gap: Spacing.two }}>
        <IconCircle size={56} backgroundColor="primaryMuted">
          <Ionicons name="mail-outline" size={24} color={theme.primary} />
        </IconCircle>
        <ThemedText type="title" style={{ fontSize: 32, lineHeight: 38 }}>
          Check your email
        </ThemedText>
        <ThemedText type="default" themeColor="textSecondary">
          We sent a 6-digit code to {email}
        </ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(160)}>
        <TextField
          label="Verification code"
          placeholder="123456"
          value={code}
          onChangeText={(text) => setCode(text.replace(/[^0-9]/g, '').slice(0, 6))}
          keyboardType="number-pad"
          autoFocus
        />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(240)}>
        {error ? (
          <ThemedText type="small" themeColor="danger">
            {error}
          </ThemedText>
        ) : null}
        <Button label="Verify" onPress={handleVerify} loading={isVerifying} disabled={isVerifying} />
        <ThemedText
          type="linkPrimary"
          style={{ textAlign: 'center' }}
          onPress={isResending ? undefined : handleResend}>
          {resendLabel}
        </ThemedText>
      </Animated.View>
    </ScreenContainer>
  );
}
