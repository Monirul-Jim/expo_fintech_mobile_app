import type { Recipient } from '@/types/user';

const SCHEME = 'nexapay://pay';

export function buildPaymentQrValue(recipient: Pick<Recipient, 'id' | 'fullName'>): string {
  const params = new URLSearchParams({ to: recipient.id, name: recipient.fullName });
  return `${SCHEME}?${params.toString()}`;
}

/** Parses a scanned NexaPay payment QR code into a recipient, or null if it's not one of ours. */
export function parsePaymentQrValue(data: string): Recipient | null {
  if (!data.startsWith(SCHEME)) return null;

  try {
    const [, queryString] = data.split('?');
    const params = new URLSearchParams(queryString);
    const id = params.get('to');
    const name = params.get('name');
    if (!id || !name) return null;

    return { id, fullName: name, handle: `@${name.toLowerCase().replace(/\s+/g, '')}` };
  } catch {
    return null;
  }
}
