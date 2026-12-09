import { useLocalSearchParams } from 'expo-router';

import { VerifyOtpScreen } from '@/features/auth/screens/verify-otp-screen';

export default function VerifyOtpRoute() {
  const { email } = useLocalSearchParams<{ email: string }>();
  return <VerifyOtpScreen email={email ?? ''} />;
}
