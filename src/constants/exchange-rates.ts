import type { CurrencyCode } from '@/types/money';

/** Mock static rates for demo purposes — the API phase will replace this with a live feed. */
export const EXCHANGE_RATES_FROM_USD: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.78,
};
