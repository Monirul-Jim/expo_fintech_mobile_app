import type { Money } from '@/types/money';

export type Recipient = {
  id: string;
  fullName: string;
  handle: string;
  avatarUrl?: string;
};

export type WalletSummary = {
  balance: Money;
  accountNumberLast4: string;
};
