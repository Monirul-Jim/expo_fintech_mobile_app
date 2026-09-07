import { supabase } from '@/lib/supabase';

export type WalletRecord = {
  balanceCents: number;
  accountNumberLast4: string;
  accountNumber: string;
  isFrozen: boolean;
  isReportedLost: boolean;
};

const WALLET_COLUMNS = 'balance_cents, account_number_last4, account_number, is_frozen, is_reported_lost';

type WalletRow = {
  balance_cents: number;
  account_number_last4: string;
  account_number: string;
  is_frozen: boolean;
  is_reported_lost: boolean;
};

function toWalletRecord(row: WalletRow): WalletRecord {
  return {
    balanceCents: row.balance_cents,
    accountNumberLast4: row.account_number_last4,
    accountNumber: row.account_number,
    isFrozen: row.is_frozen,
    isReportedLost: row.is_reported_lost,
  };
}

export async function getWallet(userId: string): Promise<WalletRecord> {
  const { data, error } = await supabase.from('wallets').select(WALLET_COLUMNS).eq('user_id', userId).single();
  if (error) throw error;

  return toWalletRecord(data);
}

/** Atomic server-side balance change (see `adjust_wallet_balance` migration) — pass a negative delta to debit. */
export async function adjustWalletBalance(userId: string, deltaCents: number): Promise<WalletRecord> {
  const { data, error } = await supabase
    .rpc('adjust_wallet_balance', { p_user_id: userId, p_delta: deltaCents })
    .single();
  if (error) throw error;

  return toWalletRecord(data as WalletRow);
}

/** Adds money to the caller's own wallet — blocked server-side while the card is frozen/reported. */
export async function topUpWallet(amountCents: number): Promise<WalletRecord> {
  const { data, error } = await supabase.rpc('top_up_wallet', { p_amount_cents: amountCents }).single();
  if (error) throw error;

  return toWalletRecord(data as WalletRow);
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

/**
 * Freeze/unfreeze the card. `reportedLost` should only be true when this
 * came from the "Report lost or stolen" flow — a plain freeze toggle leaves
 * it false so Undo only appears where it was actually reported.
 */
export async function setCardFrozen(userId: string, frozen: boolean, reportedLost = false): Promise<void> {
  const { error } = await supabase
    .from('wallets')
    .update({
      is_frozen: frozen,
      is_reported_lost: reportedLost,
      frozen_at: frozen ? new Date().toISOString() : null,
    })
    .eq('user_id', userId);
  if (error) throw error;
}
