import { translateActive } from '@/i18n';
import { supabase } from '@/lib/supabase';

export type MoneyRequestStatus = 'pending' | 'accepted' | 'declined' | 'cancelled';

export type MoneyRequest = {
  id: string;
  direction: 'incoming' | 'outgoing';
  counterpartyName: string;
  amountCents: number;
  note: string | null;
  status: MoneyRequestStatus;
  createdAt: string;
};

type MoneyRequestRow = {
  id: string;
  direction: 'incoming' | 'outgoing';
  counterparty_name: string | null;
  amount_cents: number;
  note: string | null;
  status: MoneyRequestStatus;
  created_at: string;
};

export async function listMyMoneyRequests(): Promise<MoneyRequest[]> {
  const { data, error } = await supabase.rpc('list_my_money_requests');
  if (error) throw error;

  return (data as MoneyRequestRow[]).map((row) => ({
    id: row.id,
    direction: row.direction,
    counterpartyName: row.counterparty_name ?? translateActive('activity.counterparty'),
    amountCents: row.amount_cents,
    note: row.note,
    status: row.status,
    createdAt: row.created_at,
  }));
}

export async function createMoneyRequest(payerId: string, amountCents: number, note: string): Promise<void> {
  const { error } = await supabase.rpc('create_money_request', {
    p_payer_id: payerId,
    p_amount_cents: amountCents,
    p_note: note,
  });
  if (error) throw error;
}

/** Accepting actually moves real money via transfer_funds() — same balance/limit/frozen checks apply. */
export async function respondToMoneyRequest(requestId: string, accept: boolean): Promise<void> {
  const { error } = await supabase.rpc('respond_to_money_request', {
    p_request_id: requestId,
    p_accept: accept,
  });
  if (error) throw error;
}

export async function cancelMoneyRequest(requestId: string): Promise<void> {
  const { error } = await supabase.rpc('cancel_money_request', { p_request_id: requestId });
  if (error) throw error;
}
