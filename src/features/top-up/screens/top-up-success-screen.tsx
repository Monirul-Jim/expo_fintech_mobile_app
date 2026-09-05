import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney, money } from '@/types/money';

export function TopUpSuccessScreen({ amountInCents }: { amountInCents: number }) {
  const router = useRouter();
  const theme = useTheme();

  return (
    <ScreenContainer scrollable={false}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
        <IconCircle size={72} backgroundColor="successMuted">
          <Ionicons name="checkmark" size={36} color={theme.success} />
        </IconCircle>

        <ThemedText type="subtitle" style={{ textAlign: 'center' }}>
          Money added!
        </ThemedText>
        <ThemedText type="default" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          {formatMoney(money(amountInCents))} was added to your wallet
        </ThemedText>
      </View>

      <Button label="Done" onPress={() => router.replace('/(app)')} />
    </ScreenContainer>
  );
}
