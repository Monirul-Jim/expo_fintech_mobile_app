import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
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
import { useTranslation } from '@/hooks/use-translation';

const MAX_DIGITS = 8;

export function PocketDetailScreen({ pocket }: { pocket: Pocket }) {
  const { t } = useTranslation();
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
      t('pockets.deleteTitle', { name: pocket.name }),
      pocket.savedCents > 0
        ? t('pockets.deleteReturned', { amount: formatMoney(money(pocket.savedCents)) })
        : t('pockets.deleteWarning'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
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
                title: t('pockets.deletedTitle'),
                body:
                  pocket.savedCents > 0
                    ? t('pockets.deletedBodyReturned', { name: pocket.name, amount: formatMoney(money(pocket.savedCents)) })
                    : t('pockets.deletedBody', { name: pocket.name }),
              });
            } catch (deleteError) {
              setIsDeleting(false);
              Alert.alert(
                t('pockets.deleteError'),
                deleteError instanceof Error ? deleteError.message : t('common.tryAgain'),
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
          {t('pockets.addTo', { name: pocket.name })}
        </ThemedText>

        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ThemedText type="title" style={{ fontSize: 52, lineHeight: 58 }}>
            ${digits}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {t('pockets.available', { amount: formatMoney(money(wallet.balanceInCents)) })}
          </ThemedText>
        </View>

        <AmountKeypad onKeyPress={handleKeyPress} />

        <Button label={t('common.add')} onPress={handleAddMoney} disabled={!canAdd} />
        <Button label={t('common.cancel')} variant="ghost" onPress={() => setIsAdding(false)} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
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
            {t('pockets.ofGoal', { amount: formatMoney(money(pocket.targetCents)) })}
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
        <Button label={t('common.add')} onPress={() => setIsAdding(true)} />
      </Animated.View>
    </ScreenContainer>
  );
}
