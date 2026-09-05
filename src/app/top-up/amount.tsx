import { Redirect, useLocalSearchParams } from 'expo-router';

import { TopUpAmountScreen } from '@/features/top-up/screens/top-up-amount-screen';

export default function TopUpAmountRoute() {
  const { sourceId } = useLocalSearchParams<{ sourceId: string }>();

  if (!sourceId) return <Redirect href="/top-up" />;

  return <TopUpAmountScreen sourceId={sourceId} />;
}
