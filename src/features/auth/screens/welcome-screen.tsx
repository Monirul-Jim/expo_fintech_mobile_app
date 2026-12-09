import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as SecureStore from 'expo-secure-store';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import React from 'react';
import { Dimensions, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';

const ONBOARDING_KEY = 'nexapay_onboarding_seen';
const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SLIDES = [
  {
    icon: 'wallet' as const,
    title: 'Banking that\nmoves at your speed',
    subtitle: 'One app for everything money.\nFast, secure, always with you.',
    gradient: ['#0A1628', '#1C2E58'] as const,
    accent: '#8B9FFF',
  },
  {
    icon: 'paper-plane' as const,
    title: 'Send money\nin seconds',
    subtitle: 'Transfer funds instantly to anyone,\nanywhere. No delays, no hidden fees.',
    gradient: ['#082040', '#0F3D6B'] as const,
    accent: '#4FC3F7',
  },
  {
    icon: 'stats-chart' as const,
    title: 'Track every\ndollar you spend',
    subtitle: 'Real-time insights, smart budgets,\nand spending trends at a glance.',
    gradient: ['#0A2818', '#1A5235'] as const,
    accent: '#3DDC97',
  },
  {
    icon: 'shield-checkmark' as const,
    title: 'Security you\ncan trust',
    subtitle: 'Bank-grade encryption, biometric\nlock, and SSL pinning. Always safe.',
    gradient: ['#1A0A2E', '#32166A'] as const,
    accent: '#CE93D8',
  },
] as const;

function AnimatedDot({ active }: { active: boolean }) {
  const width = useSharedValue(active ? 24 : 8);

  useEffect(() => {
    width.value = withSpring(active ? 24 : 8, { damping: 18, stiffness: 220 });
  }, [active, width]);

  const style = useAnimatedStyle(() => ({ width: width.value }));

  return <Animated.View style={[styles.dot, style]} />;
}

export function WelcomeScreen() {
  const router = useRouter();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    SecureStore.getItemAsync(ONBOARDING_KEY).then((val) => {
      if (val === 'done') {
        router.replace('/login');
      } else {
        setIsChecking(false);
      }
    });
  }, [router]);

  const finishOnboarding = async (dest: '/login' | '/register') => {
    await SecureStore.setItemAsync(ONBOARDING_KEY, 'done');
    router.replace(dest);
  };

  const goNext = () => {
    const next = currentIndex + 1;
    scrollRef.current?.scrollTo({ x: next * SCREEN_WIDTH, animated: true });
    setCurrentIndex(next);
  };

  const isLast = currentIndex === SLIDES.length - 1;
  const slide = SLIDES[currentIndex];

  if (isChecking) {
    return (
      <LinearGradient colors={SLIDES[0].gradient} style={styles.flex} />
    );
  }

  return (
    <Animated.View entering={FadeIn.duration(400)} style={styles.flex}>
      <LinearGradient colors={slide.gradient} style={styles.flex}>
        <SafeAreaView style={styles.flex}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.brandRow}>
              <View style={[styles.brandIcon, { backgroundColor: `${slide.accent}30` }]}>
                <Ionicons name="wallet" size={16} color={slide.accent} />
              </View>
              <ThemedText type="smallBold" style={styles.brandText}>NexaPay</ThemedText>
            </View>
            {!isLast && (
              <Pressable
                onPress={() => finishOnboarding('/login')}
                hitSlop={12}
                style={({ pressed }) => [styles.skipBtn, { opacity: pressed ? 0.6 : 1 }]}>
                <ThemedText type="small" style={styles.skipText}>Skip</ThemedText>
                <Ionicons name="chevron-forward" size={14} color="rgba(255,255,255,0.7)" />
              </Pressable>
            )}
          </View>

          {/* Slides */}
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            scrollEventThrottle={16}
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
              setCurrentIndex(idx);
            }}
            style={styles.slideScroll}>
            {SLIDES.map((s, i) => (
              <View key={i} style={[styles.slide, { width: SCREEN_WIDTH }]}>
                {/* Icon */}
                <Animated.View
                  key={`icon-${currentIndex}-${i}`}
                  entering={i === currentIndex ? FadeInDown.duration(500).delay(100) : undefined}
                  style={styles.iconWrap}>
                  <View style={[styles.iconRing, { borderColor: `${s.accent}25` }]}>
                    <View style={[styles.iconCircle, { backgroundColor: `${s.accent}20` }]}>
                      <Ionicons name={s.icon} size={52} color={s.accent} />
                    </View>
                  </View>
                </Animated.View>

                {/* Text */}
                <Animated.View
                  key={`text-${currentIndex}-${i}`}
                  entering={i === currentIndex ? FadeInDown.duration(500).delay(200) : undefined}
                  style={styles.textBlock}>
                  <ThemedText style={[styles.slideTitle, { color: '#FFFFFF' }]}>
                    {s.title}
                  </ThemedText>
                  <ThemedText style={styles.slideSubtitle}>{s.subtitle}</ThemedText>
                </Animated.View>
              </View>
            ))}
          </ScrollView>

          {/* Footer */}
          <Animated.View
            entering={FadeInDown.duration(500).delay(300)}
            style={styles.footer}>
            {/* Dots */}
            <View style={styles.dots}>
              {SLIDES.map((_, i) => (
                <AnimatedDot key={i} active={i === currentIndex} />
              ))}
            </View>

            {/* Buttons */}
            {isLast ? (
              <View style={styles.lastButtons}>
                <Pressable
                  onPress={() => finishOnboarding('/register')}
                  style={({ pressed }) => [
                    styles.primaryBtn,
                    { backgroundColor: slide.accent, opacity: pressed ? 0.85 : 1 },
                  ]}>
                  <ThemedText type="smallBold" style={styles.primaryBtnText}>
                    Get started
                  </ThemedText>
                  <Ionicons name="arrow-forward" size={18} color="#0B0B0F" />
                </Pressable>
                <Pressable
                  onPress={() => finishOnboarding('/login')}
                  style={({ pressed }) => [styles.ghostBtn, { opacity: pressed ? 0.6 : 1 }]}>
                  <ThemedText type="small" style={styles.ghostBtnText}>
                    I already have an account
                  </ThemedText>
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={goNext}
                style={({ pressed }) => [
                  styles.nextBtn,
                  { backgroundColor: slide.accent, opacity: pressed ? 0.85 : 1 },
                ]}>
                <ThemedText type="smallBold" style={styles.primaryBtnText}>Next</ThemedText>
                <Ionicons name="arrow-forward" size={18} color="#0B0B0F" />
              </Pressable>
            )}
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.three,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  brandIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  skipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  skipText: {
    color: 'rgba(255,255,255,0.7)',
  },
  slideScroll: {
    flex: 1,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    gap: Spacing.five,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconRing: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  slideTitle: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  slideSubtitle: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.65)',
  },
  footer: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.four,
    alignItems: 'center',
  },
  dots: {
    flexDirection: 'row',
    gap: Spacing.one,
    alignItems: 'center',
  },
  dot: {
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  lastButtons: {
    width: '100%',
    gap: Spacing.two,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.three + 2,
    borderRadius: Radius.large,
  },
  primaryBtnText: {
    color: '#0B0B0F',
    fontSize: 16,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.three + 2,
    paddingHorizontal: Spacing.five,
    borderRadius: Radius.large,
  },
  ghostBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.two,
  },
  ghostBtnText: {
    color: 'rgba(255,255,255,0.75)',
  },
});
