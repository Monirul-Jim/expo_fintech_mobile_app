import type { Transaction, TransactionCategory } from '@/types/transaction';

export type CategoryBreakdownItem = {
  category: TransactionCategory;
  totalCents: number;
  percentage: number;
};

export function computeCategoryBreakdown(transactions: Transaction[]): CategoryBreakdownItem[] {
  const totalsByCategory = new Map<TransactionCategory, number>();

  for (const transaction of transactions) {
    if (transaction.direction !== 'DEBIT' || transaction.status === 'FAILED') continue;
    const spent = Math.abs(transaction.amount.amountInCents);
    totalsByCategory.set(transaction.category, (totalsByCategory.get(transaction.category) ?? 0) + spent);
  }

  const grandTotal = [...totalsByCategory.values()].reduce((sum, value) => sum + value, 0);

  return [...totalsByCategory.entries()]
    .map(([category, totalCents]) => ({
      category,
      totalCents,
      percentage: grandTotal === 0 ? 0 : totalCents / grandTotal,
    }))
    .sort((a, b) => b.totalCents - a.totalCents);
}

export function computeIncomeExpenseTotals(transactions: Transaction[]) {
  let incomeCents = 0;
  let expenseCents = 0;

  for (const transaction of transactions) {
    if (transaction.status === 'FAILED') continue;
    if (transaction.direction === 'CREDIT') {
      incomeCents += transaction.amount.amountInCents;
    } else {
      expenseCents += Math.abs(transaction.amount.amountInCents);
    }
  }

  return { incomeCents, expenseCents };
}
