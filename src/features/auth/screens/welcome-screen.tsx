import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Gradients, MaxContentWidth, Radius, Shadow, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const FEATURES: { icon: keyof typeof Ionicons.glyphMap; label: string }[] = [
  { icon: 'flash-outline', label: 'Send & request money instantly' },
  { icon: 'stats-chart-outline', label: 'Track spending in real time' },
  { icon: 'shield-checkmark-outline', label: 'Bank-grade security & biometric lock' },
];

export function WelcomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const scheme = useColorScheme();
  const gradientColors = scheme === 'dark' ? Gradients.cardDark : Gradients.card;

  return (
    <LinearGradient colors={gradientColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <View style={styles.content}>
          <View style={styles.brandRow}>
            <View style={styles.brandIcon}>
              <Ionicons name="wallet" size={20} color="#FFFFFF" />
            </View>
            <ThemedText type="smallBold" style={styles.brandText}>
              NexaPay
            </ThemedText>
          </View>

          <View style={styles.hero}>
            <ThemedText type="title" style={styles.heroTitle}>
              Banking that moves at your speed
            </ThemedText>
            <ThemedText type="default" style={styles.heroSubtitle}>
              Send money, track spending, and manage your card — all in one place.
            </ThemedText>
          </View>

          <View style={[styles.sheet, { backgroundColor: theme.surface }, Shadow]}>
            <View style={{ gap: Spacing.three }}>
              {FEATURES.map((feature) => (
                <View key={feature.label} style={styles.featureRow}>
                  <View style={[styles.featureIcon, { backgroundColor: theme.primaryMuted }]}>
                    <Ionicons name={feature.icon} size={16} color={theme.primary} />
                  </View>
                  <ThemedText type="small" style={{ flex: 1 }}>
                    {feature.label}
                  </ThemedText>
                </View>
              ))}
            </View>

            <View style={{ gap: Spacing.two }}>
              <Pressable
                onPress={() => router.push('/register')}
                style={({ pressed }) => [
                  styles.primaryButton,
                  { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
                ]}>
                <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
                  Get started
                </ThemedText>
              </Pressable>

              <Pressable
                onPress={() => router.push('/login')}
                style={({ pressed }) => [styles.secondaryButton, { opacity: pressed ? 0.6 : 1 }]}>
                <ThemedText type="smallBold">I already have an account</ThemedText>
              </Pressable>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingTop: Spacing.three,
  },
  brandIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    color: '#FFFFFF',
  },
  hero: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.two,
    paddingBottom: Spacing.six,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 34,
    lineHeight: 40,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.85)',
  },
  sheet: {
    borderRadius: Radius.xlarge,
    padding: Spacing.four,
    gap: Spacing.four,
    marginBottom: Spacing.four,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  featureIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Radius.medium,
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Radius.medium,
  },
});
