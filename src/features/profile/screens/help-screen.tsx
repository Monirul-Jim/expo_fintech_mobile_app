import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Linking, Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Collapsible } from '@/components/ui/collapsible';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const FAQS = [
  {
    question: 'How do I send money?',
    answer: 'Tap Send on the Home tab, choose a recipient, enter an amount, and confirm.',
  },
  {
    question: 'Is my money insured?',
    answer: 'This is a demo app — no real funds are held or transferred.',
  },
  {
    question: 'How do I freeze my card?',
    answer: 'Go to the Cards tab and toggle "Freeze card" to instantly block new transactions.',
  },
  {
    question: 'How do I enable biometric unlock?',
    answer: 'Go to Profile > Security and turn on biometric unlock.',
  },
];

export function HelpScreen() {
  const router = useRouter();
  const theme = useTheme();

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)}>
        <ThemedText type="subtitle">Help & support</ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(140)}>
      <View style={{ gap: Spacing.three }}>
        {FAQS.map((faq) => (
          <Collapsible key={faq.question} title={faq.question}>
            <ThemedText type="small">{faq.answer}</ThemedText>
          </Collapsible>
        ))}
      </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(240)}>
      <Surface padded={false} style={{ paddingHorizontal: Spacing.three }}>
        <ListRow
          leading={
            <IconCircle backgroundColor="primaryMuted">
              <Ionicons name="sparkles-outline" size={20} color={theme.primary} />
            </IconCircle>
          }
          title="Chat with AI Assistant"
          subtitle="Get instant help from our AI"
          trailing={<Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />}
          onPress={() => router.push('/support-chat' as never)}
        />
        <ListRow
          leading={
            <IconCircle backgroundColor="primaryMuted">
              <Ionicons name="mail-outline" size={20} color={theme.primary} />
            </IconCircle>
          }
          title="Email support"
          subtitle="support@nexapay.app"
          onPress={() => Linking.openURL('mailto:support@nexapay.app')}
        />
        <ListRow
          leading={
            <IconCircle backgroundColor="primaryMuted">
              <Ionicons name="call-outline" size={20} color={theme.primary} />
            </IconCircle>
          }
          title="Call us"
          subtitle="+1 (800) 555-0199"
          onPress={() => Linking.openURL('tel:+18005550199')}
        />
      </Surface>
      </Animated.View>
    </ScreenContainer>
  );
}
