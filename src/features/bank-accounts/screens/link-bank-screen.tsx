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
import { availableBanks } from '@/features/bank-accounts/mock/accounts';
import { useTheme } from '@/hooks/use-theme';
import { linkAccount } from '@/redux/feature/bankAccountsSlice';
import { useAppDispatch } from '@/redux/hooks';

type Step = 'select' | 'connecting' | 'success';

export function LinkBankScreen() {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const [step, setStep] = useState<Step>('select');
  const [selectedBank, setSelectedBank] = useState<string | null>(null);

  const handleSelectBank = (bankName: string) => {
    setSelectedBank(bankName);
    setStep('connecting');
    // No backend yet — the API phase will replace this with a real bank-linking flow (e.g. Plaid).
    setTimeout(() => {
      dispatch(
        linkAccount({
          id: `bank_${Date.now()}`,
          bankName,
          accountLast4: String(Math.floor(1000 + Math.random() * 9000)),
          status: 'LINKED',
        }),
      );
      setStep('success');
    }, 1200);
  };

  if (step === 'connecting') {
    return (
      <ScreenContainer scrollable={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
          <IconCircle size={72} backgroundColor="primaryMuted">
            <Ionicons name="sync-outline" size={32} color={theme.primary} />
          </IconCircle>
          <ThemedText type="subtitle">Connecting to {selectedBank}…</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            This won&apos;t take long
          </ThemedText>
        </View>
      </ScreenContainer>
    );
  }

  if (step === 'success') {
    return (
      <ScreenContainer scrollable={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
          <IconCircle size={72} backgroundColor="successMuted">
            <Ionicons name="checkmark" size={36} color={theme.success} />
          </IconCircle>
          <ThemedText type="subtitle">{selectedBank} linked!</ThemedText>
        </View>
        <Button label="Done" onPress={() => router.replace('/bank-accounts')} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
        <Ionicons name="chevron-back" size={24} color={theme.text} />
      </Pressable>

      <ThemedText type="subtitle">Choose your bank</ThemedText>

      <Surface padded={false} style={{ paddingHorizontal: Spacing.three }}>
        {availableBanks.map((bank) => (
          <ListRow
            key={bank}
            leading={
              <IconCircle>
                <Ionicons name="business-outline" size={20} color={theme.text} />
              </IconCircle>
            }
            title={bank}
            trailing={<Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />}
            onPress={() => handleSelectBank(bank)}
          />
        ))}
      </Surface>
    </ScreenContainer>
  );
}
