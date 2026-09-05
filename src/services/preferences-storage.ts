import { getPreference, setPreference } from '@/services/local-storage';
import type { CurrencyCode } from '@/types/money';

const STORAGE_KEY = 'nexapay_display_currency';
const VALID_CURRENCIES: CurrencyCode[] = ['USD', 'EUR', 'GBP'];

export async function getDisplayCurrency(): Promise<CurrencyCode> {
  const value = await getPreference(STORAGE_KEY);
  return VALID_CURRENCIES.includes(value as CurrencyCode) ? (value as CurrencyCode) : 'USD';
}

export async function setDisplayCurrency(currency: CurrencyCode): Promise<void> {
  await setPreference(STORAGE_KEY, currency);
}
