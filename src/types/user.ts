import type { Money } from '@/types/money';

export type Recipient = {
  id: string;
  fullName: string;
  /** Either an @handle (mock contacts) or a masked account number, e.g. "Acc •••• 4821". */
  handle: string;
  bankName?: string;
  avatarUrl?: string;
};

export type WalletSummary = {
  balance: Money;
  accountNumberLast4: string;
};
