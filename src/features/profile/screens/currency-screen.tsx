import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { EXCHANGE_RATES_FROM_USD } from '@/constants/exchange-rates';
import { useTheme } from '@/hooks/use-theme';
import { selectPreferences, setCurrency } from '@/redux/feature/preferencesSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDisplayCurrency } from '@/services/preferences-storage';
import type { TranslationKey } from '@/i18n';
import { convertMoney, formatMoney, money, type CurrencyCode } from '@/types/money';
import { useTranslation } from '@/hooks/use-translation';

const CURRENCIES: CurrencyCode[] = ['USD', 'EUR', 'GBP'];

export function CurrencyScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { currency } = useAppSelector(selectPreferences);

  const [fromCurrency, setFromCurrency] = useState<CurrencyCode>('USD');
  const [toCurrency, setToCurrency] = useState<CurrencyCode>('EUR');
  const [amountText, setAmountText] = useState('100');

  const handleSelectCurrency = async (value: CurrencyCode) => {
    dispatch(setCurrency(value));
    await setDisplayCurrency(value);
  };

  const converted = useMemo(() => {
    const amountInCents = Math.round((parseFloat(amountText || '0') || 0) * 100);
    return convertMoney(money(amountInCents, fromCurrency), toCurrency, EXCHANGE_RATES_FROM_USD);
  }, [amountText, fromCurrency, toCurrency]);

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)}>
        <ThemedText type="subtitle">{t('currency.title')}</ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(140)}>
      <View style={{ gap: Spacing.two }}>
        <ThemedText type="smallBold">{t('currency.display')}</ThemedText>
        <Surface padded={false} style={{ paddingHorizontal: Spacing.three }}>
          {CURRENCIES.map((code) => (
            <ListRow
              key={code}
              leading={
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: theme.backgroundElement,
                  }}>
                  <ThemedText type="smallBold">{code}</ThemedText>
                </View>
              }
              title={t(CURRENCY_LABEL_KEYS[code])}
              onPress={() => handleSelectCurrency(code)}
              trailing={
                currency === code ? (
                  <Ionicons name="checkmark-circle" size={22} color={theme.primary} />
                ) : undefined
              }
            />
          ))}
        </Surface>
      </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(240)}>
      <View style={{ gap: Spacing.two }}>
        <ThemedText type="smallBold">{t('currency.converter')}</ThemedText>
        <Surface style={{ gap: Spacing.three }}>
          <TextField
            label={t('common.amount')}
            value={amountText}
            onChangeText={setAmountText}
            keyboardType="decimal-pad"
          />

          <View style={{ flexDirection: 'row', gap: Spacing.three }}>
            <CurrencyToggle
              label={t('currency.from')}
              value={fromCurrency}
              onChange={setFromCurrency}
            />
            <CurrencyToggle label={t('currency.to')} value={toCurrency} onChange={setToCurrency} />
          </View>

          <View style={{ alignItems: 'center', paddingTop: Spacing.two }}>
            <ThemedText type="title" style={{ fontSize: 28, lineHeight: 34 }}>
              {formatMoney(converted)}
            </ThemedText>
          </View>
        </Surface>
      </View>
      </Animated.View>
    </ScreenContainer>
  );
}

const CURRENCY_LABEL_KEYS: Record<CurrencyCode, TranslationKey> = {
  USD: 'currency.usd',
  EUR: 'currency.eur',
  GBP: 'currency.gbp',
};

function CurrencyToggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: CurrencyCode;
  onChange: (value: CurrencyCode) => void;
}) {
  const theme = useTheme();

  const cycle = () => {
    const currentIndex = CURRENCIES.indexOf(value);
    onChange(CURRENCIES[(currentIndex + 1) % CURRENCIES.length]);
  };

  return (
    <Pressable
      onPress={cycle}
      style={{
        flex: 1,
        gap: 4,
        paddingVertical: Spacing.two,
        paddingHorizontal: Spacing.three,
        borderRadius: 12,
        backgroundColor: theme.backgroundElement,
        alignItems: 'center',
      }}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold">{value}</ThemedText>
    </Pressable>
  );
}
