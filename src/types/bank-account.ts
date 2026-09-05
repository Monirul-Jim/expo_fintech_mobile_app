export type BankAccountStatus = 'LINKED' | 'PENDING';

export type BankAccount = {
  id: string;
  bankName: string;
  accountLast4: string;
  status: BankAccountStatus;
};
