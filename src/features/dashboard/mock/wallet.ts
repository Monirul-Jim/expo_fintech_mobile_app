import { money } from '@/types/money';
import type { WalletSummary } from '@/types/user';

export const mockWallet: WalletSummary = {
  balance: money(1284050),
  accountNumberLast4: '7724',
};
