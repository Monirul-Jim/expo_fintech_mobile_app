import { money } from '@/types/money';
import type { Transaction } from '@/types/transaction';

function daysAgo(days: number, hour = 12, minute = 0): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export const mockTransactions: Transaction[] = [
  {
    id: 'txn_001',
    title: 'Uber',
    subtitle: 'Ride • San Francisco',
    amount: money(-1840),
    direction: 'DEBIT',
    status: 'COMPLETED',
    category: 'TRANSPORT',
    occurredAt: daysAgo(0, 8, 12),
    merchantInitial: 'U',
  },
  {
    id: 'txn_002',
    title: 'Salary',
    subtitle: 'Nexa Labs Inc.',
    amount: money(320000),
    direction: 'CREDIT',
    status: 'COMPLETED',
    category: 'INCOME',
    occurredAt: daysAgo(0, 6, 0),
    merchantInitial: 'N',
  },
  {
    id: 'txn_003',
    title: 'Netflix',
    subtitle: 'Subscription',
    amount: money(-1599),
    direction: 'DEBIT',
    status: 'COMPLETED',
    category: 'ENTERTAINMENT',
    occurredAt: daysAgo(1, 19, 30),
    merchantInitial: 'N',
  },
  {
    id: 'txn_004',
    title: 'Whole Foods',
    subtitle: 'Groceries',
    amount: money(-6720),
    direction: 'DEBIT',
    status: 'COMPLETED',
    category: 'SHOPPING',
    occurredAt: daysAgo(1, 17, 5),
    merchantInitial: 'W',
  },
  {
    id: 'txn_005',
    title: 'Sarah Chen',
    subtitle: 'Send money',
    amount: money(-5000),
    direction: 'DEBIT',
    status: 'PENDING',
    category: 'TRANSFER',
    occurredAt: daysAgo(2, 14, 45),
    merchantInitial: 'S',
  },
  {
    id: 'txn_006',
    title: 'Electric Bill',
    subtitle: 'PG&E',
    amount: money(-9840),
    direction: 'DEBIT',
    status: 'COMPLETED',
    category: 'BILLS',
    occurredAt: daysAgo(2, 9, 0),
    merchantInitial: 'P',
  },
  {
    id: 'txn_007',
    title: 'Refund',
    subtitle: 'Amazon',
    amount: money(2399),
    direction: 'CREDIT',
    status: 'COMPLETED',
    category: 'SHOPPING',
    occurredAt: daysAgo(3, 11, 20),
    merchantInitial: 'A',
  },
  {
    id: 'txn_008',
    title: 'Card Payment Declined',
    subtitle: 'Best Buy',
    amount: money(-12999),
    direction: 'DEBIT',
    status: 'FAILED',
    category: 'SHOPPING',
    occurredAt: daysAgo(4, 16, 10),
    merchantInitial: 'B',
  },
];

export function getTransactionById(id: string): Transaction | undefined {
  return mockTransactions.find((transaction) => transaction.id === id);
}
