import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Linking, Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { Collapsible } from '@/components/ui/collapsible';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { TranslationKey } from '@/i18n';
import { useTranslation } from '@/hooks/use-translation';

const FAQS: { question: TranslationKey; answer: TranslationKey }[] = [
  { question: 'help.q1', answer: 'help.a1' },
  { question: 'help.q2', answer: 'help.a2' },
  { question: 'help.q3', answer: 'help.a3' },
  { question: 'help.q4', answer: 'help.a4' },
];

export function HelpScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)}>
        <ThemedText type="subtitle">{t('help.title')}</ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(140)}>
      <View style={{ gap: Spacing.three }}>
        {FAQS.map((faq) => (
          <Collapsible key={faq.question} title={t(faq.question)}>
            <ThemedText type="small">{t(faq.answer)}</ThemedText>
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
          title={t('help.chat')}
          subtitle={t('help.chatHint')}
          trailing={<DirectionalIcon name="chevron-forward" size={18} color={theme.textSecondary} />}
          onPress={() => router.push('/support-chat' as never)}
        />
        <ListRow
          leading={
            <IconCircle backgroundColor="primaryMuted">
              <Ionicons name="mail-outline" size={20} color={theme.primary} />
            </IconCircle>
          }
          title={t('help.email')}
          subtitle="support@nexapay.app"
          onPress={() => Linking.openURL('mailto:support@nexapay.app')}
        />
        <ListRow
          leading={
            <IconCircle backgroundColor="primaryMuted">
              <Ionicons name="call-outline" size={20} color={theme.primary} />
            </IconCircle>
          }
          title={t('help.call')}
          subtitle="+1 (800) 555-0199"
          onPress={() => Linking.openURL('tel:+18005550199')}
        />
      </Surface>
      </Animated.View>
    </ScreenContainer>
  );
}
