import type { BankAccount } from '@/types/bank-account';

export const mockBankAccounts: BankAccount[] = [
  { id: 'bank_001', bankName: 'Chase', accountLast4: '4821', status: 'LINKED' },
];

export const availableBanks = ['Chase', 'Bank of America', 'Wells Fargo', 'Citibank', 'Capital One'];
