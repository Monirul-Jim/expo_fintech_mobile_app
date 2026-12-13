import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Switch, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { TextField } from '@/components/ui/text-field';
import { Radius, Spacing } from '@/constants/theme';
import { useNotify } from '@/hooks/use-notify';
import { useTheme } from '@/hooks/use-theme';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { contribute, selectRoundUps } from '@/redux/feature/pocketsSlice';
import { addScheduledTransfer } from '@/redux/feature/scheduledTransfersSlice';
import { addRealTransaction } from '@/redux/feature/transactionsSlice';
import { debit } from '@/redux/feature/walletSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { contributeToPocket } from '@/services/pocket-service';
import { scheduleReversalSweep } from '@/services/reversal-sweep-service';
import { createScheduledTransfer } from '@/services/scheduled-transfer-service';
import { adjustWalletBalance, transferFunds } from '@/services/wallet-service';
import { formatMoney, money } from '@/types/money';
import type { TransferFrequency } from '@/types/scheduled-transfer';
import type { Recipient } from '@/types/user';
import { useTranslation } from '@/hooks/use-translation';

export type ReviewScreenProps = {
  recipient: Recipient;
  amountInCents: number;
};

export function ReviewScreen({ recipient, amountInCents }: ReviewScreenProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const notify = useNotify();
  const roundUps = useAppSelector(selectRoundUps);
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [repeatEnabled, setRepeatEnabled] = useState(false);
  const [frequency, setFrequency] = useState<TransferFrequency>('MONTHLY');
  const amount = money(amountInCents);

  const spareChangeCents = roundUps.enabled ? (100 - (amountInCents % 100)) % 100 : 0;
  const totalDebitCents = amountInCents + spareChangeCents;

  const handleConfirm = async () => {
    if (!user) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Real, atomic P2P transfer: debits this wallet and credits the
      // recipient's server-side, and notifies them.
      await transferFunds(recipient.id, amountInCents);
      // If the recipient's account turns out to be frozen, this bounces the
      // payment back within seconds instead of waiting for the periodic cron.
      scheduleReversalSweep();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : t('send.error'));
      setIsSubmitting(false);
      return;
    }

    dispatch(debit(totalDebitCents));
    dispatch(
      addRealTransaction({
        id: `local_${Date.now()}`,
        title: t('send.localTitle', { name: recipient.fullName }),
        amount: money(-amountInCents),
        direction: 'DEBIT',
        status: 'COMPLETED',
        category: 'TRANSFER',
        occurredAt: new Date().toISOString(),
      }),
    );
    // transfer_funds() only notifies the recipient server-side — the sender
    // gets their own confirmation from here.
    notify({
      kind: 'transaction',
      title: t('send.notifTitle'),
      body: t('send.notifBody', { amount: formatMoney(money(amountInCents)), name: recipient.fullName }),
    });

    if (spareChangeCents > 0) {
      dispatch(contribute({ id: roundUps.pocketId, amountCents: spareChangeCents }));
      adjustWalletBalance(user.id, -spareChangeCents).catch(() => {});
      contributeToPocket(roundUps.pocketId, spareChangeCents).catch(() => {});
    }

    if (repeatEnabled) {
      const nextRunAt = new Date();
      nextRunAt.setDate(nextRunAt.getDate() + (frequency === 'WEEKLY' ? 7 : 30));
      try {
        const transfer = await createScheduledTransfer(user.id, {
          recipientId: recipient.id,
          recipientName: recipient.fullName,
          amountCents: amountInCents,
          frequency,
          nextRunAt: nextRunAt.toISOString(),
        });
        dispatch(addScheduledTransfer(transfer));
      } catch {
        // Non-critical — the one-off transfer already went through above.
      }
    }

    router.replace({
      pathname: '/send-money/success',
      params: {
        recipientId: recipient.id,
        recipientName: recipient.fullName,
        handle: recipient.handle,
        bankName: recipient.bankName ?? '',
        amountInCents: String(amountInCents),
      },
    });
  };

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <ThemedText type="subtitle">{t('send.reviewTitle')}</ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(80)} style={{ alignItems: 'center', gap: Spacing.two }}>
        <Avatar name={recipient.fullName} size={64} />
        <ThemedText type="title" style={{ fontSize: 34, lineHeight: 40 }}>
          {formatMoney(amount)}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {t('send.to', { name: recipient.fullName })}
          {recipient.handle ? ` (${recipient.handle})` : ''}
          {recipient.bankName ? ` · ${recipient.bankName}` : ''}
        </ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(160)}>
      <Surface style={{ gap: Spacing.three }}>
        <DetailRow label={t('send.recipient')} value={recipient.fullName} />
        <Divider />
        <DetailRow label={t('common.amount')} value={formatMoney(amount)} />
        <Divider />
        <DetailRow label={t('common.fee')} value={t('common.free')} />
        {spareChangeCents > 0 ? (
          <>
            <Divider />
            <DetailRow
              label={t('send.roundUp')}
              value={`+${formatMoney(money(spareChangeCents))}`}
            />
          </>
        ) : null}
      </Surface>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(240)}>
      <TextField
        label={t('common.noteOptional')}
        placeholder={t('common.noteHint')}
        value={note}
        onChangeText={setNote}
      />
      </Animated.View>

      <Surface>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
          <IconCircle backgroundColor="primaryMuted">
            <Ionicons name="repeat-outline" size={20} color={theme.primary} />
          </IconCircle>
          <View style={{ flex: 1, gap: 2 }}>
            <ThemedText type="default">{t('send.repeat')}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {t('send.repeatHint')}
            </ThemedText>
          </View>
          <Switch value={repeatEnabled} onValueChange={setRepeatEnabled} />
        </View>

        {repeatEnabled ? (
          <View style={{ flexDirection: 'row', gap: Spacing.two, marginTop: Spacing.three }}>
            {(['WEEKLY', 'MONTHLY'] as TransferFrequency[]).map((option) => {
              const active = frequency === option;
              return (
                <Pressable
                  key={option}
                  onPress={() => setFrequency(option)}
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    paddingVertical: Spacing.two,
                    borderRadius: Radius.small,
                    backgroundColor: active ? theme.primary : theme.backgroundElement,
                  }}>
                  <ThemedText type="small" style={{ color: active ? theme.onPrimary : theme.text }}>
                    {option === 'WEEKLY' ? t('send.weekly') : t('send.monthly')}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </Surface>

      {submitError ? (
        <ThemedText type="small" themeColor="danger">
          {submitError}
        </ThemedText>
      ) : null}

      <Button
        label={t('send.confirmSend')}
        onPress={handleConfirm}
        loading={isSubmitting}
        disabled={isSubmitting}
      />
    </ScreenContainer>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold">{value}</ThemedText>
    </View>
  );
}
