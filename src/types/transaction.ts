import type { Money } from '@/types/money';

export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REVERSED';

export type TransactionDirection = 'CREDIT' | 'DEBIT';

export type TransactionCategory =
  | 'TRANSFER'
  | 'SHOPPING'
  | 'FOOD'
  | 'TRANSPORT'
  | 'ENTERTAINMENT'
  | 'INCOME'
  | 'BILLS'
  | 'OTHER';

export type Transaction = {
  id: string;
  title: string;
  subtitle?: string;
  amount: Money;
  direction: TransactionDirection;
  status: TransactionStatus;
  category: TransactionCategory;
  /** ISO-8601 timestamp. */
  occurredAt: string;
  merchantInitial?: string;
};
