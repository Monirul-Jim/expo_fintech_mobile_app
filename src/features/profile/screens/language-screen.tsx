import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Alert, Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/hooks/use-translation';
import {
  applyLayoutDirection,
  LANGUAGES,
  reloadIfPossible,
  setActiveLanguage,
  type LanguageCode,
} from '@/i18n';
import { setLanguage } from '@/redux/feature/preferencesSlice';
import { useAppDispatch } from '@/redux/hooks';
import { setLanguagePreference } from '@/services/preferences-storage';

export function LanguageScreen() {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { t, language } = useTranslation();

  const handleSelect = async (next: LanguageCode) => {
    if (next === language) return;

    await setLanguagePreference(next);
    setActiveLanguage(next);
    dispatch(setLanguage(next));

    const directionChanged = applyLayoutDirection(next);
    if (!directionChanged) return;

    // Switching to or from Arabic flips the whole layout, which React Native
    // only applies on a fresh JS context.
    if (!reloadIfPossible()) {
      Alert.alert(t('language.restartTitle'), t('language.restartMessage'));
    }
  };

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)} style={{ gap: Spacing.one }}>
        <ThemedText type="subtitle">{t('language.title')}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {t('language.subtitle')}
        </ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(140)}>
        <View style={{ gap: Spacing.two }}>
          <Surface padded={false} style={{ paddingHorizontal: Spacing.three }}>
            {LANGUAGES.map((item) => (
              <ListRow
                key={item.code}
                title={item.nativeName}
                subtitle={item.englishName}
                onPress={() => handleSelect(item.code)}
                trailing={
                  language === item.code ? (
                    <Ionicons name="checkmark-circle" size={22} color={theme.primary} />
                  ) : undefined
                }
              />
            ))}
          </Surface>
        </View>
      </Animated.View>
    </ScreenContainer>
  );
}
