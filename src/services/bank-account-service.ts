import { supabase } from '@/lib/supabase';
import type { BankAccount, BankAccountStatus } from '@/types/bank-account';

type BankAccountRow = {
  id: string;
  bank_name: string;
  account_last4: string;
  status: 'linked' | 'pending' | 'failed';
};

function toBankAccount(row: BankAccountRow): BankAccount {
  const statusMap: Record<BankAccountRow['status'], BankAccountStatus> = {
    linked: 'LINKED',
    pending: 'PENDING',
    failed: 'PENDING',
  };
  return {
    id: row.id,
    bankName: row.bank_name,
    accountLast4: row.account_last4,
    status: statusMap[row.status],
  };
}

export async function listBankAccounts(userId: string): Promise<BankAccount[]> {
  const { data, error } = await supabase
    .from('bank_accounts')
    .select('id, bank_name, account_last4, status')
    .eq('user_id', userId)
    .order('linked_at', { ascending: false });
  if (error) throw error;

  return data.map(toBankAccount);
}

export async function linkBankAccount(
  userId: string,
  input: { bankName: string; accountHolderName: string; accountNumber: string },
): Promise<BankAccount> {
  const accountLast4 = input.accountNumber.slice(-4);

  const { data, error } = await supabase
    .from('bank_accounts')
    .insert({
      user_id: userId,
      bank_name: input.bankName,
      account_holder_name: input.accountHolderName,
      account_last4: accountLast4,
      status: 'linked',
    })
    .select('id, bank_name, account_last4, status')
    .single();
  if (error) throw error;

  return toBankAccount(data);
}
