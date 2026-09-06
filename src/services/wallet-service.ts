import { supabase } from '@/lib/supabase';

export type WalletRecord = {
  balanceCents: number;
  accountNumberLast4: string;
};

export async function getWallet(userId: string): Promise<WalletRecord> {
  const { data, error } = await supabase
    .from('wallets')
    .select('balance_cents, account_number_last4')
    .eq('user_id', userId)
    .single();
  if (error) throw error;

  return { balanceCents: data.balance_cents, accountNumberLast4: data.account_number_last4 };
}

/** Atomic server-side balance change (see `adjust_wallet_balance` migration) — pass a negative delta to debit. */
export async function adjustWalletBalance(userId: string, deltaCents: number): Promise<WalletRecord> {
  const { data, error } = await supabase
    .rpc('adjust_wallet_balance', { p_user_id: userId, p_delta: deltaCents })
    .single();
  if (error) throw error;

  const row = data as { balance_cents: number; account_number_last4: string };
  return { balanceCents: row.balance_cents, accountNumberLast4: row.account_number_last4 };
}
