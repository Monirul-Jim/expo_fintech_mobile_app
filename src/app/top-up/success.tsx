import { Redirect, useLocalSearchParams } from 'expo-router';

import { TopUpSuccessScreen } from '@/features/top-up/screens/top-up-success-screen';

export default function TopUpSuccessRoute() {
  const { amountInCents } = useLocalSearchParams<{ amountInCents: string }>();

  if (!amountInCents) return <Redirect href="/(app)" />;

  return <TopUpSuccessScreen amountInCents={Number(amountInCents)} />;
}
