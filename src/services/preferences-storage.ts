import { getPreference, setPreference } from '@/services/local-storage';
import { DEFAULT_LANGUAGE, isLanguageCode, type LanguageCode } from '@/i18n';
import type { CurrencyCode } from '@/types/money';

const LANGUAGE_KEY = 'nexapay_language';

export async function getLanguage(): Promise<LanguageCode> {
  const value = await getPreference(LANGUAGE_KEY);
  return isLanguageCode(value) ? value : DEFAULT_LANGUAGE;
}

export async function setLanguagePreference(language: LanguageCode): Promise<void> {
  await setPreference(LANGUAGE_KEY, language);
}

const STORAGE_KEY = 'nexapay_display_currency';
const VALID_CURRENCIES: CurrencyCode[] = ['USD', 'EUR', 'GBP'];

export async function getDisplayCurrency(): Promise<CurrencyCode> {
  const value = await getPreference(STORAGE_KEY);
  return VALID_CURRENCIES.includes(value as CurrencyCode) ? (value as CurrencyCode) : 'USD';
}

export async function setDisplayCurrency(currency: CurrencyCode): Promise<void> {
  await setPreference(STORAGE_KEY, currency);
}
