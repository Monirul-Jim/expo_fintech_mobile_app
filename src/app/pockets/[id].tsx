import { Redirect, useLocalSearchParams } from 'expo-router';

import { PocketDetailScreen } from '@/features/pockets/screens/pocket-detail-screen';
import { selectPocketById } from '@/redux/feature/pocketsSlice';
import { useAppSelector } from '@/redux/hooks';

export default function PocketDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pocket = useAppSelector(selectPocketById(id));

  if (!pocket) return <Redirect href="/pockets" />;

  return <PocketDetailScreen pocket={pocket} />;
}
