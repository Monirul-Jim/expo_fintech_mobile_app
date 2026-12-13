import { useCallback } from 'react';

import { translate, type TranslationKey } from '@/i18n';
import { selectPreferences } from '@/redux/feature/preferencesSlice';
import { useAppSelector } from '@/redux/hooks';

/** `t('key', { name })` in the user's chosen language; re-renders when the language changes. */
export function useTranslation() {
  const { language } = useAppSelector(selectPreferences);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) =>
      translate(language, key, params),
    [language],
  );

  return { t, language };
}
