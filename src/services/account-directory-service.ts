import { supabase } from '@/lib/supabase';

export type AccountLookupResult = {
  userId: string;
  fullName: string;
  accountNumber: string;
  bankName: string | null;
};

type AccountLookupRow = {
  user_id: string;
  full_name: string;
  account_number: string;
  bank_name: string | null;
};

/** Prefix search over account numbers — never returns the full directory, only exact/prefix matches. */
export async function findAccountsByNumber(query: string): Promise<AccountLookupResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const { data, error } = await supabase.rpc('find_account_by_number', { p_query: trimmed });
  if (error) throw error;

  return (data as AccountLookupRow[]).map((row) => ({
    userId: row.user_id,
    fullName: row.full_name,
    accountNumber: row.account_number,
    bankName: row.bank_name,
  }));
}
