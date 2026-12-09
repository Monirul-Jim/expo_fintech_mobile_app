import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Radius, Spacing } from '@/constants/theme';
import { AmountKeypad } from '@/features/send-money/components/amount-keypad';
import { useNotify } from '@/hooks/use-notify';
import { useTheme } from '@/hooks/use-theme';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { contribute, removePocket } from '@/redux/feature/pocketsSlice';
import { credit, debit, selectWallet } from '@/redux/feature/walletSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { contributeToPocket, deletePocket } from '@/services/pocket-service';
import { adjustWalletBalance } from '@/services/wallet-service';
import { formatMoney, money } from '@/types/money';
import type { Pocket } from '@/types/pocket';

const MAX_DIGITS = 8;

export function PocketDetailScreen({ pocket }: { pocket: Pocket }) {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const notify = useNotify();
  const user = useAppSelector(selectCurrentUser);
  const wallet = useAppSelector(selectWallet);
  const [digits, setDigits] = useState('0');
  const [isAdding, setIsAdding] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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
    if (!user) return;
    dispatch(debit(amountInCents));
    dispatch(contribute({ id: pocket.id, amountCents: amountInCents }));
    adjustWalletBalance(user.id, -amountInCents).catch(() => {});
    contributeToPocket(pocket.id, amountInCents).catch(() => {});
    setDigits('0');
    setIsAdding(false);
  };

  const handleDelete = () => {
    Alert.alert(
      `Delete ${pocket.name}?`,
      pocket.savedCents > 0
        ? `${formatMoney(money(pocket.savedCents))} will be returned to your wallet. This can't be undone.`
        : "This can't be undone.",
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            try {
              await deletePocket(pocket.id);
              dispatch(removePocket(pocket.id));
              if (pocket.savedCents > 0 && user) {
                dispatch(credit(pocket.savedCents));
                adjustWalletBalance(user.id, pocket.savedCents).catch(() => {});
              }
              router.back();
              notify({
                kind: 'transaction',
                title: 'Pocket deleted',
                body:
                  pocket.savedCents > 0
                    ? `${pocket.name} was deleted — ${formatMoney(money(pocket.savedCents))} returned to your wallet`
                    : `${pocket.name} was deleted`,
              });
            } catch (deleteError) {
              setIsDeleting(false);
              Alert.alert(
                'Could not delete pocket',
                deleteError instanceof Error ? deleteError.message : 'Please try again.',
              );
            }
          },
        },
      ],
    );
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
      <Animated.View entering={FadeInDown.duration(400).delay(0)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
        <Pressable onPress={handleDelete} hitSlop={12} disabled={isDeleting}>
          <Ionicons name="trash-outline" size={22} color={theme.danger} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={ZoomIn.duration(400).delay(60)} style={{ alignItems: 'center', gap: Spacing.two }}>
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
      </Animated.View>

      {progress !== undefined ? (
        <Animated.View entering={FadeInDown.duration(400).delay(160)}>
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
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInDown.duration(400).delay(240)}>
        <Button label="Add money" onPress={() => setIsAdding(true)} />
      </Animated.View>
    </ScreenContainer>
  );
}
