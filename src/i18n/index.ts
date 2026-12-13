import { DevSettings, I18nManager } from 'react-native';

import { translations, type TranslationKey } from './translations';

export type { TranslationKey };
export type LanguageCode = 'en' | 'bn' | 'ar';

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

/** `nativeName` is always shown in its own script so users can find their language. */
export const LANGUAGES: { code: LanguageCode; nativeName: string; englishName: string }[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bangla' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic' },
];

const RTL_LANGUAGES: LanguageCode[] = ['ar'];

export function isLanguageCode(value: unknown): value is LanguageCode {
  return LANGUAGES.some((language) => language.code === value);
}

export function isRtlLanguage(language: LanguageCode): boolean {
  return RTL_LANGUAGES.includes(language);
}

export function translate(
  language: LanguageCode,
  key: TranslationKey,
  params?: Record<string, string | number>,
): string {
  const template = translations[language][key] ?? translations.en[key] ?? key;
  if (!params) return template;

  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

/**
 * Points the native layout direction at the given language. React Native only
 * re-reads this on a fresh JS context, so a change needs a reload to show.
 * Returns true when the native direction actually changed.
 */
export function applyLayoutDirection(language: LanguageCode): boolean {
  const rtl = isRtlLanguage(language);

  // `allowRTL(false)` also stops a device set to Arabic from mirroring an
  // English or Bangla UI.
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);

  return I18nManager.isRTL !== rtl;
}

/** Reloads the JS bundle in development; production builds must be restarted by the user. */
export function reloadIfPossible(): boolean {
  if (__DEV__) {
    DevSettings.reload();
    return true;
  }
  return false;
}

// --- Non-React access (services, utils) -----------------------------------
// Components should use `useTranslation()`. Code that runs outside React keeps
// the language in sync through `setActiveLanguage`, called whenever it changes.

let activeLanguage: LanguageCode = DEFAULT_LANGUAGE;

export function setActiveLanguage(language: LanguageCode) {
  activeLanguage = language;
}

export function getActiveLanguage(): LanguageCode {
  return activeLanguage;
}

export function translateActive(
  key: TranslationKey,
  params?: Record<string, string | number>,
): string {
  return translate(activeLanguage, key, params);
}

const DATE_LOCALES: Record<LanguageCode, string> = {
  en: 'en-US',
  bn: 'bn-BD',
  ar: 'ar',
};

/** BCP 47 locale for `toLocaleDateString` & friends in the active language. */
export function getActiveLocale(): string {
  return DATE_LOCALES[activeLanguage];
}

/**
 * Validation schemas (zod) hold translation keys as their error messages, since
 * they're built outside React. Form fields call this to turn a key into text;
 * anything that isn't a key (e.g. a server error) is returned unchanged.
 */
export function translateIfKey(language: LanguageCode, text: string): string {
  return text in translations.en ? translate(language, text as TranslationKey) : text;
}
