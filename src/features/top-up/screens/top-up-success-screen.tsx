import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { View, StyleSheet, Share } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  withSequence,
  withDelay,
  Easing,
  FadeInUp,
  FadeInDown,
  ZoomIn,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Surface } from '@/components/ui/surface';
import { Divider } from '@/components/ui/divider';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Spacing, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney, money } from '@/types/money';
import { getActiveLocale } from '@/i18n';
import { useTranslation } from '@/hooks/use-translation';

function ConfettiParticle({ delay, angle, distance, color }: { delay: number; angle: number; distance: number; color: string }) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.2);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  useEffect(() => {
    const rad = (angle * Math.PI) / 180;
    const targetX = Math.cos(rad) * distance;
    const targetY = Math.sin(rad) * distance;

    opacity.value = withDelay(
      delay,
      withSequence(
        withTiming(1, { duration: 200 }),
        withDelay(600, withTiming(0, { duration: 400 }))
      )
    );

    scale.value = withDelay(
      delay,
      withSequence(
        withSpring(1, { damping: 8 }),
        withTiming(0.4, { duration: 600 })
      )
    );

    translateX.value = withDelay(
      delay,
      withTiming(targetX, { duration: 1000, easing: Easing.out(Easing.quad) })
    );

    translateY.value = withDelay(
      delay,
      withTiming(targetY, { duration: 1000, easing: Easing.out(Easing.quad) })
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: 10,
          height: 10,
          borderRadius: 5,
          backgroundColor: color,
        },
        animatedStyle,
      ]}
    />
  );
}

export function TopUpSuccessScreen({ amountInCents }: { amountInCents: number }) {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();

  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.6);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.35, { duration: 1200, easing: Easing.out(Easing.ease) }),
        withTiming(1, { duration: 0 })
      ),
      -1,
      false
    );
    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 1200, easing: Easing.out(Easing.ease) }),
        withTiming(0.6, { duration: 0 })
      ),
      -1,
      false
    );
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  const particles = [
    { angle: 0, distance: 90, color: theme.success, delay: 100 },
    { angle: 45, distance: 110, color: theme.primary, delay: 150 },
    { angle: 90, distance: 85, color: '#F2C94C', delay: 80 },
    { angle: 135, distance: 105, color: theme.success, delay: 120 },
    { angle: 180, distance: 95, color: theme.primary, delay: 200 },
    { angle: 225, distance: 115, color: '#3DDC97', delay: 140 },
    { angle: 270, distance: 90, color: theme.warning, delay: 160 },
    { angle: 315, distance: 100, color: theme.success, delay: 110 },
  ];

  const handleShare = async () => {
    try {
      await Share.share({
        message: t('topup.shareMessage', {
          amount: formatMoney(money(amountInCents)),
          ref: Math.floor(100000 + Math.random() * 900000),
        }),
      });
    } catch (e) {
      // Ignore share error
    }
  };

  const txnDate = new Date().toLocaleDateString(getActiveLocale(), {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <ScreenContainer scrollable={false}>
      <View style={styles.container}>
        {/* Animated Checkmark Circle with Particles & Pulse */}
        <View style={styles.iconContainer}>
          {particles.map((p, idx) => (
            <ConfettiParticle key={idx} {...p} />
          ))}

          <Animated.View
            style={[
              styles.pulseRing,
              { backgroundColor: theme.successMuted },
              pulseStyle,
            ]}
          />

          <Animated.View
            entering={ZoomIn.duration(500).springify().damping(12)}
            style={[styles.checkmarkCircle, { backgroundColor: theme.success }]}
          >
            <Ionicons name="add-circle" size={48} color="#FFFFFF" />
          </Animated.View>
        </View>

        {/* Title & Amount */}
        <Animated.View entering={FadeInUp.delay(200).duration(400)} style={styles.textBlock}>
          <View style={[styles.badge, { backgroundColor: theme.successMuted }]}>
            <Ionicons name="checkmark-circle" size={16} color={theme.success} />
            <ThemedText type="small" style={{ color: theme.success, fontWeight: '700' }}>
              {t('topup.successTitle')}
            </ThemedText>
          </View>

          <ThemedText type="title" style={styles.amountText}>
            +{formatMoney(money(amountInCents))}
          </ThemedText>

          <ThemedText type="default" themeColor="textSecondary" style={{ textAlign: 'center' }}>
            {t('topup.successDesc')}
          </ThemedText>
        </Animated.View>

        {/* Summary Card */}
        <Animated.View entering={FadeInDown.delay(350).duration(500)} style={styles.cardWrapper}>
          <Surface style={styles.summaryCard}>
            <View style={styles.sourceRow}>
              <View style={[styles.sourceIcon, { backgroundColor: theme.primaryMuted }]}>
                <Ionicons name="wallet-outline" size={24} color={theme.primary} />
              </View>
              <View style={{ flex: 1, gap: Spacing.one }}>
                <ThemedText type="defaultSemiBold">{t('common.nexapayWallet')}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {t('topup.status')}
                </ThemedText>
              </View>
            </View>

            <Divider />

            <View style={styles.detailRow}>
              <ThemedText type="small" themeColor="textSecondary">
                {t('common.dateTime')}
              </ThemedText>
              <ThemedText type="smallSemiBold">{txnDate}</ThemedText>
            </View>

            <View style={styles.detailRow}>
              <ThemedText type="small" themeColor="textSecondary">
                {t('topup.fee')}
              </ThemedText>
              <ThemedText type="smallSemiBold" style={{ color: theme.success }}>
                {t('common.freeZero')}
              </ThemedText>
            </View>

            <View style={styles.detailRow}>
              <ThemedText type="small" themeColor="textSecondary">
                {t('topup.reference')}
              </ThemedText>
              <ThemedText type="smallSemiBold">#TOP-883492</ThemedText>
            </View>
          </Surface>
        </Animated.View>
      </View>

      {/* Action Buttons */}
      <Animated.View entering={FadeInUp.delay(500).duration(400)} style={styles.buttonRow}>
        <Button
          label={t('common.shareReceipt')}
          variant="outline"
          onPress={handleShare}
          style={{ flex: 1 }}
        />
        <Button
          label={t('common.done')}
          onPress={() => router.replace('/(app)')}
          style={{ flex: 1 }}
        />
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.four,
    paddingHorizontal: Spacing.two,
  },
  iconContainer: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  pulseRing: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  checkmarkCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#177350',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  textBlock: {
    alignItems: 'center',
    gap: Spacing.one,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
    marginBottom: Spacing.one,
  },
  amountText: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  cardWrapper: {
    width: '100%',
    marginTop: Spacing.two,
  },
  summaryCard: {
    width: '100%',
    padding: Spacing.three,
    borderRadius: Radius.large,
    gap: Spacing.two,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  sourceIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    width: '100%',
    paddingBottom: Spacing.two,
  },
});

