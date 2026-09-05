export type CurrencyCode = 'USD' | 'EUR' | 'GBP';

/**
 * Money is always modeled as integer minor units (cents) to avoid
 * floating-point rounding errors in a financial UI.
 */
export type Money = {
  amountInCents: number;
  currency: CurrencyCode;
};

const CURRENCY_LOCALE: Record<CurrencyCode, string> = {
  USD: 'en-US',
  EUR: 'de-DE',
  GBP: 'en-GB',
};

export function formatMoney({ amountInCents, currency }: Money): string {
  const formatter = new Intl.NumberFormat(CURRENCY_LOCALE[currency], {
    style: 'currency',
    currency,
  });
  return formatter.format(amountInCents / 100);
}

/** Signed amount, e.g. "+$3,200.00" / "-$18.40", for transaction rows. */
export function formatSignedMoney(money: Money): string {
  const sign = money.amountInCents < 0 ? '-' : '+';
  const absolute: Money = { ...money, amountInCents: Math.abs(money.amountInCents) };
  return `${sign}${formatMoney(absolute)}`;
}

export function money(amountInCents: number, currency: CurrencyCode = 'USD'): Money {
  return { amountInCents, currency };
}

/** Converts using the mock static rate table in `constants/exchange-rates`. */
export function convertMoney(
  source: Money,
  toCurrency: CurrencyCode,
  ratesFromUsd: Record<CurrencyCode, number>,
): Money {
  if (source.currency === toCurrency) return source;

  const amountInUsdCents = source.amountInCents / ratesFromUsd[source.currency];
  const amountInCents = Math.round(amountInUsdCents * ratesFromUsd[toCurrency]);
  return { amountInCents, currency: toCurrency };
}
