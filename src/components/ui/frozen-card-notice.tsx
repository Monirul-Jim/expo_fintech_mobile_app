import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/hooks/use-translation';

/** Shown in place of Send Money / Pay / Add Money while the card is frozen or reported lost/stolen. */
export function FrozenCardNotice({ isReportedLost = false }: { isReportedLost?: boolean }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, paddingHorizontal: Spacing.four }}>
      <IconCircle size={72} backgroundColor="dangerMuted">
        <Ionicons name="snow-outline" size={32} color={theme.danger} />
      </IconCircle>
      <ThemedText type="subtitle" style={{ textAlign: 'center' }}>
        {isReportedLost ? t('report.reportedTitle') : t('cards.frozenTitle')}
      </ThemedText>
      <ThemedText type="default" themeColor="textSecondary" style={{ textAlign: 'center' }}>
        {t('cards.frozenNotice')}
      </ThemedText>
      <Button label={t('cards.manage')} onPress={() => router.push('/(app)/cards')} />
    </View>
  );
}
