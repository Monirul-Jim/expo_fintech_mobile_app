import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, useColorScheme } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Gradients, Radius, Shadow, Spacing } from '@/constants/theme';
import type { VirtualCard } from '@/types/card';
import { useTranslation } from '@/hooks/use-translation';

export function VirtualCardVisual({ card, revealed = false }: { card: VirtualCard; revealed?: boolean }) {
  const { t } = useTranslation();
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? Gradients.cardDark : Gradients.card;

  return (
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.card, Shadow]}>
      <View style={styles.topRow}>
        <ThemedText type="smallBold" style={styles.network}>
          {card.network}
        </ThemedText>
        {card.status === 'FROZEN' ? (
          <ThemedText type="small" style={styles.frozenLabel}>
            {t('cards.frozenLabel')}
          </ThemedText>
        ) : null}
      </View>

      <ThemedText type="subtitle" style={styles.number}>
        {revealed ? `4532 1187 4462 ${card.last4}` : `•••• •••• •••• ${card.last4}`}
      </ThemedText>

      <View style={styles.bottomRow}>
        <ThemedText type="smallBold" style={styles.holderName}>
          {card.holderName.toUpperCase()}
        </ThemedText>
        <View style={styles.metaRow}>
          {revealed ? (
            <ThemedText type="smallBold" style={styles.expiry}>
              CVV 123
            </ThemedText>
          ) : null}
          <ThemedText type="smallBold" style={styles.expiry}>
            {card.expiry}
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
    gap: Spacing.four,
    aspectRatio: 1.6,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  network: {
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  frozenLabel: {
    color: 'rgba(255,255,255,0.85)',
  },
  number: {
    color: '#FFFFFF',
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  metaRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  holderName: {
    color: 'rgba(255,255,255,0.9)',
    letterSpacing: 0.5,
  },
  expiry: {
    color: 'rgba(255,255,255,0.9)',
  },
});
