import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { reportLostOrStolen, selectPrimaryCard } from '@/redux/feature/cardsSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';

export function ReportCardScreen() {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const card = useAppSelector(selectPrimaryCard);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reported, setReported] = useState(false);

  const handleReport = () => {
    setIsSubmitting(true);
    // No backend yet — the API phase wires this to a real card-blocking request.
    setTimeout(() => {
      dispatch(reportLostOrStolen({ id: card.id }));
      setIsSubmitting(false);
      setReported(true);
    }, 800);
  };

  if (reported) {
    return (
      <ScreenContainer scrollable={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
          <IconCircle size={72} backgroundColor="successMuted">
            <Ionicons name="checkmark" size={36} color={theme.success} />
          </IconCircle>
          <ThemedText type="subtitle" style={{ textAlign: 'center' }}>
            Card frozen & reported
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
            A replacement card will arrive within 5-7 business days
          </ThemedText>
        </View>
        <Button label="Done" onPress={() => router.replace('/(app)/cards')} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
        <Ionicons name="chevron-back" size={24} color={theme.text} />
      </Pressable>

      <View style={{ alignItems: 'center', gap: Spacing.two }}>
        <IconCircle size={64} backgroundColor="dangerMuted">
          <Ionicons name="warning-outline" size={28} color={theme.danger} />
        </IconCircle>
        <ThemedText type="subtitle" style={{ textAlign: 'center' }}>
          Report card lost or stolen
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          •••• {card.last4} will be permanently blocked
        </ThemedText>
      </View>

      <Surface padded={false} style={{ paddingHorizontal: Spacing.three }}>
        <ListRow
          leading={
            <IconCircle backgroundColor="dangerMuted">
              <Ionicons name="snow-outline" size={20} color={theme.danger} />
            </IconCircle>
          }
          title="Card frozen immediately"
          subtitle="No new transactions will be approved"
        />
        <ListRow
          leading={
            <IconCircle backgroundColor="primaryMuted">
              <Ionicons name="card-outline" size={20} color={theme.primary} />
            </IconCircle>
          }
          title="Replacement card ordered"
          subtitle="Arrives in 5-7 business days"
        />
      </Surface>

      <Button
        label="Freeze & report card"
        variant="danger"
        onPress={handleReport}
        loading={isSubmitting}
        disabled={isSubmitting}
      />
    </ScreenContainer>
  );
}
