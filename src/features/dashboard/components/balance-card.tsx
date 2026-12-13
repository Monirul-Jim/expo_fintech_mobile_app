import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, useColorScheme } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTranslation } from '@/hooks/use-translation';
import { Gradients, Radius, Shadow, Spacing } from '@/constants/theme';
import { formatMoney, type Money } from '@/types/money';

export type BalanceCardProps = {
  balance: Money;
  cardLast4: string;
  holderName: string;
};

export function BalanceCard({ balance, cardLast4, holderName }: BalanceCardProps) {
  const scheme = useColorScheme();
  const { t } = useTranslation();
  const colors = scheme === 'dark' ? Gradients.cardDark : Gradients.card;

  return (
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.card, Shadow]}>
      <View style={styles.topRow}>
        <ThemedText type="small" style={styles.mutedLabel}>
          {t('dashboard.availableBalance')}
        </ThemedText>
        <Ionicons name="eye-outline" size={18} color="rgba(255,255,255,0.85)" />
      </View>

      <ThemedText type="title" style={styles.balance} numberOfLines={1} adjustsFontSizeToFit>
        {formatMoney(balance)}
      </ThemedText>

      <View style={styles.bottomRow}>
        <ThemedText type="smallBold" style={styles.holderName}>
          {holderName.toUpperCase()}
        </ThemedText>
        <View style={styles.cardNumberRow}>
          <Ionicons name="card-outline" size={16} color="rgba(255,255,255,0.85)" />
          <ThemedText type="smallBold" style={styles.cardNumber}>
            •••• {cardLast4}
          </ThemedText>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xlarge,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mutedLabel: {
    color: 'rgba(255,255,255,0.85)',
  },
  balance: {
    color: '#FFFFFF',
    fontSize: 40,
    lineHeight: 46,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  holderName: {
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 0.5,
  },
  cardNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  cardNumber: {
    color: '#FFFFFF',
  },
});
