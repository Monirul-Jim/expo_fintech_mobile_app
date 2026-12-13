import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { linkBankSchema, type LinkBankFormValues } from '@/features/bank-accounts/validation/schemas';
import { useNotify } from '@/hooks/use-notify';
import { useTheme } from '@/hooks/use-theme';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { linkAccount } from '@/redux/feature/bankAccountsSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { credit } from '@/redux/feature/walletSlice';
import { linkBankAccount } from '@/services/bank-account-service';
import { adjustWalletBalance } from '@/services/wallet-service';
import { formatMoney, money } from '@/types/money';
import { useTranslation } from '@/hooks/use-translation';

type Step = 'form' | 'connecting' | 'success';

// A linked bank simulates an initial deposit landing in the wallet, like a
// real bank-linking flow that pulls in the account's available balance.
const MIN_DEPOSIT_CENTS = 20000;
const MAX_DEPOSIT_CENTS = 250000;

function randomDepositCents() {
  return Math.floor(MIN_DEPOSIT_CENTS + Math.random() * (MAX_DEPOSIT_CENTS - MIN_DEPOSIT_CENTS));
}

export function LinkBankScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const notify = useNotify();

  const [step, setStep] = useState<Step>('form');
  const [bankName, setBankName] = useState('');
  const [depositedCents, setDepositedCents] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LinkBankFormValues>({
    resolver: zodResolver(linkBankSchema),
    defaultValues: { bankName: '', accountHolderName: user?.fullName ?? '', accountNumber: '' },
  });

  const onSubmit = async (values: LinkBankFormValues) => {
    if (!user) return;
    setFormError(null);
    setStep('connecting');
    setBankName(values.bankName);

    try {
      const account = await linkBankAccount(user.id, values);
      dispatch(linkAccount(account));

      const deposit = randomDepositCents();
      dispatch(credit(deposit));
      adjustWalletBalance(user.id, deposit).catch(() => {});
      setDepositedCents(deposit);
      setStep('success');

      notify({
        kind: 'transaction',
        title: t('banks.linkedTitle'),
        body: t('banks.linkedBody', { name: values.bankName }),
      });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : t('banks.linkError'));
      setStep('form');
    }
  };

  if (step === 'connecting') {
    return (
      <ScreenContainer scrollable={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
          <IconCircle size={72} backgroundColor="primaryMuted">
            <Ionicons name="sync-outline" size={32} color={theme.primary} />
          </IconCircle>
          <ThemedText type="subtitle">{t('banks.connecting', { name: bankName })}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {t('banks.wontTake')}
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
          <ThemedText type="subtitle">{bankName} linked!</ThemedText>
          <ThemedText type="default" themeColor="textSecondary" style={{ textAlign: 'center' }}>
            {formatMoney(money(depositedCents))} added to your wallet
          </ThemedText>
        </View>
        <Button label={t('common.done')} onPress={() => router.replace('/bank-accounts')} />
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

      <Animated.View entering={FadeInDown.duration(400).delay(60)}>
        <View style={{ gap: Spacing.one }}>
          <ThemedText type="subtitle">{t('banks.linkTitle')}</ThemedText>
          <ThemedText type="default" themeColor="textSecondary">
            {t('banks.linkHint')}
          </ThemedText>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(140)}>
      <View style={{ gap: Spacing.three }}>
        <Controller
          control={control}
          name="bankName"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label={t('banks.bankName')}
              placeholder={t('banks.bankPlaceholder')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.bankName?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="accountHolderName"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label={t('banks.holderName')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.accountHolderName?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="accountNumber"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label={t('banks.accountNumber')}
              placeholder="1234567890"
              keyboardType="number-pad"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.accountNumber?.message}
              helperText={errors.accountNumber ? undefined : t('banks.last4Only')}
            />
          )}
        />
      </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(260)}>
        {formError ? (
          <ThemedText type="small" themeColor="danger">
            {formError}
          </ThemedText>
        ) : null}
        <Button label={t('banks.saveLink')} onPress={handleSubmit(onSubmit)} loading={isSubmitting} />
      </Animated.View>
    </ScreenContainer>
  );
}
