import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { useNotify } from '@/hooks/use-notify';
import { useTheme } from '@/hooks/use-theme';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { selectPrimaryCard } from '@/redux/feature/cardsSlice';
import { setCardFrozenState, selectWallet } from '@/redux/feature/walletSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setCardFrozen } from '@/services/wallet-service';
import { useTranslation } from '@/hooks/use-translation';

export function ReportCardScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const notify = useNotify();
  const user = useAppSelector(selectCurrentUser);
  const wallet = useAppSelector(selectWallet);
  const card = useAppSelector(selectPrimaryCard);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleReport = async () => {
    if (!user) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await setCardFrozen(user.id, true, true);
      dispatch(setCardFrozenState({ isFrozen: true, isReportedLost: true }));
      notify({
        kind: 'security',
        title: t('report.reportedTitle'),
        body: t('report.reportedBody', { last4: card.last4 }),
      });
    } catch (reportError) {
      setError(reportError instanceof Error ? reportError.message : t('report.reportError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUndo = async () => {
    if (!user) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await setCardFrozen(user.id, false, false);
      dispatch(setCardFrozenState({ isFrozen: false, isReportedLost: false }));
      notify({
        kind: 'security',
        title: t('report.undoTitle'),
        body: t('report.undoBody', { last4: card.last4 }),
      });
    } catch (undoError) {
      setError(undoError instanceof Error ? undoError.message : t('report.undoError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (wallet.isReportedLost) {
    return (
      <ScreenContainer scrollable={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
          <IconCircle size={72} backgroundColor="dangerMuted">
            <Ionicons name="snow-outline" size={36} color={theme.danger} />
          </IconCircle>
          <ThemedText type="subtitle" style={{ textAlign: 'center' }}>
            {t('report.reportedTitle')}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
            {t('report.frozenDetail', { last4: card.last4 })}
          </ThemedText>
        </View>

        {error ? (
          <ThemedText type="small" themeColor="danger" style={{ textAlign: 'center' }}>
            {error}
          </ThemedText>
        ) : null}

        <Button label={t('report.undoButton')} variant="secondary" onPress={handleUndo} loading={isSubmitting} />
        <Button label={t('common.done')} onPress={() => router.replace('/(app)/cards')} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)} style={{ alignItems: 'center', gap: Spacing.two }}>
        <IconCircle size={64} backgroundColor="dangerMuted">
          <Ionicons name="warning-outline" size={28} color={theme.danger} />
        </IconCircle>
        <ThemedText type="subtitle" style={{ textAlign: 'center' }}>
          {t('report.title')}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          {t('report.willBlock', { last4: card.last4 })}
        </ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(140)}>
      <Surface padded={false} style={{ paddingHorizontal: Spacing.three }}>
        <ListRow
          leading={
            <IconCircle backgroundColor="dangerMuted">
              <Ionicons name="snow-outline" size={20} color={theme.danger} />
            </IconCircle>
          }
          title={t('report.frozenNow')}
          subtitle={t('report.frozenNowHint')}
        />
        <ListRow
          leading={
            <IconCircle backgroundColor="primaryMuted">
              <Ionicons name="arrow-undo-outline" size={20} color={theme.primary} />
            </IconCircle>
          }
          title={t('report.mistake')}
          subtitle={t('report.mistakeHint')}
        />
      </Surface>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(240)}>
        {error ? (
          <ThemedText type="small" themeColor="danger">
            {error}
          </ThemedText>
        ) : null}
        <Button
          label={t('report.freezeReport')}
          variant="danger"
          onPress={handleReport}
          loading={isSubmitting}
          disabled={isSubmitting}
        />
      </Animated.View>
    </ScreenContainer>
  );
}
