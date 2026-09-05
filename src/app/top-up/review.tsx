import { Redirect, useLocalSearchParams } from 'expo-router';

import { TopUpReviewScreen } from '@/features/top-up/screens/top-up-review-screen';

export default function TopUpReviewRoute() {
  const { sourceId, amountInCents } = useLocalSearchParams<{
    sourceId: string;
    amountInCents: string;
  }>();

  if (!sourceId || !amountInCents) return <Redirect href="/top-up" />;

  return <TopUpReviewScreen sourceId={sourceId} amountInCents={Number(amountInCents)} />;
}
