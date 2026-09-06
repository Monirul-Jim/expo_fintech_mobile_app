import { supabase } from '@/lib/supabase';
import type { ScheduledTransfer, TransferFrequency } from '@/types/scheduled-transfer';

type ScheduledTransferRow = {
  id: string;
  recipient_id: string;
  recipient_name: string;
  amount_cents: number;
  frequency: TransferFrequency;
  next_run_at: string;
  active: boolean;
};

function toScheduledTransfer(row: ScheduledTransferRow): ScheduledTransfer {
  return {
    id: row.id,
    recipientId: row.recipient_id,
    recipientName: row.recipient_name,
    amountCents: row.amount_cents,
    frequency: row.frequency,
    nextRunAt: row.next_run_at,
    active: row.active,
  };
}

export async function listScheduledTransfers(userId: string): Promise<ScheduledTransfer[]> {
  const { data, error } = await supabase
    .from('scheduled_transfers')
    .select('id, recipient_id, recipient_name, amount_cents, frequency, next_run_at, active')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;

  return data.map(toScheduledTransfer);
}

export async function createScheduledTransfer(
  userId: string,
  input: {
    recipientId: string;
    recipientName: string;
    amountCents: number;
    frequency: TransferFrequency;
    nextRunAt: string;
  },
): Promise<ScheduledTransfer> {
  const { data, error } = await supabase
    .from('scheduled_transfers')
    .insert({
      user_id: userId,
      recipient_id: input.recipientId,
      recipient_name: input.recipientName,
      amount_cents: input.amountCents,
      frequency: input.frequency,
      next_run_at: input.nextRunAt,
    })
    .select('id, recipient_id, recipient_name, amount_cents, frequency, next_run_at, active')
    .single();
  if (error) throw error;

  return toScheduledTransfer(data);
}

export async function setScheduledTransferActive(id: string, active: boolean): Promise<void> {
  const { error } = await supabase.from('scheduled_transfers').update({ active }).eq('id', id);
  if (error) throw error;
}

export async function deleteScheduledTransfer(id: string): Promise<void> {
  const { error } = await supabase.from('scheduled_transfers').delete().eq('id', id);
  if (error) throw error;
}
