import type { TransactionCategory } from '@/types/transaction';

export type Budget = {
  category: TransactionCategory;
  limitCents: number;
};
