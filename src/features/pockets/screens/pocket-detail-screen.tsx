import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Radius, Spacing } from '@/constants/theme';
import { AmountKeypad } from '@/features/send-money/components/amount-keypad';
import { useTheme } from '@/hooks/use-theme';
import { contribute } from '@/redux/feature/pocketsSlice';
import { debit, selectWallet } from '@/redux/feature/walletSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { formatMoney, money } from '@/types/money';
import type { Pocket } from '@/types/pocket';

const MAX_DIGITS = 8;

export function PocketDetailScreen({ pocket }: { pocket: Pocket }) {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const wallet = useAppSelector(selectWallet);
  const [digits, setDigits] = useState('0');
  const [isAdding, setIsAdding] = useState(false);

  const amountInCents = Math.round(parseFloat(digits || '0') * 100);
  const progress = pocket.targetCents ? Math.min(pocket.savedCents / pocket.targetCents, 1) : undefined;
  const canAdd = amountInCents > 0 && amountInCents <= wallet.balanceInCents;

  const handleKeyPress = (key: string) => {
    if (key === 'del') {
      setDigits((current) => (current.length > 1 ? current.slice(0, -1) : '0'));
      return;
    }
    if (key === '.' && digits.includes('.')) return;
    setDigits((current) => {
      const next = current === '0' && key !== '.' ? key : current + key;
      return next.replace('.', '').length > MAX_DIGITS ? current : next;
    });
  };

  const handleAddMoney = () => {
    dispatch(debit(amountInCents));
    dispatch(contribute({ id: pocket.id, amountCents: amountInCents }));
    setDigits('0');
    setIsAdding(false);
  };

  if (isAdding) {
    return (
      <ScreenContainer scrollable={false}>
        <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          Add to {pocket.name}
        </ThemedText>

        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ThemedText type="title" style={{ fontSize: 52, lineHeight: 58 }}>
            ${digits}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {formatMoney(money(wallet.balanceInCents))} available
          </ThemedText>
        </View>

        <AmountKeypad onKeyPress={handleKeyPress} />

        <Button label="Add money" onPress={handleAddMoney} disabled={!canAdd} />
        <Button label="Cancel" variant="ghost" onPress={() => setIsAdding(false)} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
        <Ionicons name="chevron-back" size={24} color={theme.text} />
      </Pressable>

      <View style={{ alignItems: 'center', gap: Spacing.two }}>
        <IconCircle size={64} backgroundColor="primaryMuted">
          <Ionicons name={pocket.icon as keyof typeof Ionicons.glyphMap} size={28} color={theme.primary} />
        </IconCircle>
        <ThemedText type="subtitle">{pocket.name}</ThemedText>
        <ThemedText type="title" style={{ fontSize: 34, lineHeight: 40 }}>
          {formatMoney(money(pocket.savedCents))}
        </ThemedText>
        {pocket.targetCents ? (
          <ThemedText type="small" themeColor="textSecondary">
            of {formatMoney(money(pocket.targetCents))} goal
          </ThemedText>
        ) : null}
      </View>

      {progress !== undefined ? (
        <Surface>
          <View style={{ height: 10, borderRadius: Radius.pill, backgroundColor: theme.backgroundElement, overflow: 'hidden' }}>
            <View
              style={{
                height: '100%',
                width: `${progress * 100}%`,
                backgroundColor: theme.primary,
                borderRadius: Radius.pill,
              }}
            />
          </View>
        </Surface>
      ) : null}

      <Button label="Add money" onPress={() => setIsAdding(true)} />
    </ScreenContainer>
  );
}
