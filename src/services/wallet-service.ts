import { supabase } from '@/lib/supabase';

export type WalletRecord = {
  balanceCents: number;
  accountNumberLast4: string;
  accountNumber: string;
};

export async function getWallet(userId: string): Promise<WalletRecord> {
  const { data, error } = await supabase
    .from('wallets')
    .select('balance_cents, account_number_last4, account_number')
    .eq('user_id', userId)
    .single();
  if (error) throw error;

  return {
    balanceCents: data.balance_cents,
    accountNumberLast4: data.account_number_last4,
    accountNumber: data.account_number,
  };
}

/** Atomic server-side balance change (see `adjust_wallet_balance` migration) — pass a negative delta to debit. */
export async function adjustWalletBalance(userId: string, deltaCents: number): Promise<WalletRecord> {
  const { data, error } = await supabase
    .rpc('adjust_wallet_balance', { p_user_id: userId, p_delta: deltaCents })
    .single();
  if (error) throw error;

  const row = data as { balance_cents: number; account_number_last4: string; account_number: string };
  return {
    balanceCents: row.balance_cents,
    accountNumberLast4: row.account_number_last4,
    accountNumber: row.account_number,
  };
}

/**
 * Atomic real P2P transfer (see `transfer_funds` migration): debits the
 * caller, credits the recipient, and notifies them — all server-side, since
 * RLS never lets a client credit someone else's wallet directly.
 */
export async function transferFunds(recipientUserId: string, amountCents: number): Promise<void> {
  const { error } = await supabase.rpc('transfer_funds', {
    p_recipient_id: recipientUserId,
    p_amount_cents: amountCents,
  });
  if (error) throw error;
}
