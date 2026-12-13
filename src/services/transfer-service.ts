import { translateActive } from '@/i18n';
import { supabase } from '@/lib/supabase';
import { money } from '@/types/money';
import type { Transaction } from '@/types/transaction';

type ActivityKind = 'transfer_sent' | 'transfer_received' | 'purchase';
type ActivityStatus = 'completed' | 'declined' | 'reversed';

type ActivityRow = {
  id: string;
  kind: ActivityKind;
  counterparty_name: string | null;
  amount_cents: number;
  status: ActivityStatus;
  decline_reason: string | null;
  created_at: string;
};

function toTransaction(row: ActivityRow): Transaction {
  const name = row.counterparty_name ?? translateActive('activity.counterparty');

  if (row.kind === 'purchase') {
    const isDeclined = row.status === 'declined';
    return {
      id: row.id,
      title: isDeclined
        ? translateActive('pay.declinedAt', { name })
        : translateActive('pay.paidAt', { name }),
      subtitle: isDeclined ? row.decline_reason ?? undefined : undefined,
      amount: money(-row.amount_cents),
      direction: 'DEBIT',
      status: isDeclined ? 'FAILED' : 'COMPLETED',
      category: 'SHOPPING',
      occurredAt: row.created_at,
    };
  }

  const isSent = row.kind === 'transfer_sent';
  const isReversed = row.status === 'reversed';

  return {
    id: row.id,
    title: isSent
      ? translateActive('send.localTitle', { name })
      : translateActive('activity.receivedFrom', { name }),
    subtitle: isReversed ? (isSent ? translateActive('activity.returned') : (row.decline_reason ?? undefined)) : undefined,
    amount: money(isSent ? -row.amount_cents : row.amount_cents),
    direction: isSent ? 'DEBIT' : 'CREDIT',
    status: isReversed ? 'REVERSED' : 'COMPLETED',
    category: 'TRANSFER',
    occurredAt: row.created_at,
  };
}

/** The caller's own real activity: P2P transfers (sent/received, including reversals) and merchant purchases (including declines), merged and sorted. */
export async function listMyActivity(): Promise<Transaction[]> {
  const { data, error } = await supabase.rpc('list_my_activity');
  if (error) throw error;

  return (data as ActivityRow[]).map(toTransaction);
}
