// Supabase Edge Function: executes due recurring "send money" schedules.
// Invoked on a daily cron (see .github/workflows/process-scheduled-transfers.yml).
// Runs with the service-role key, so it can touch every user's wallet —
// something a client-side call could never be trusted to do.
import { createClient } from 'jsr:@supabase/supabase-js@2';

type ScheduledTransfer = {
  id: string;
  user_id: string;
  recipient_name: string;
  amount_cents: number;
  frequency: 'WEEKLY' | 'MONTHLY';
  next_run_at: string;
};

function advance(nextRunAt: string, frequency: 'WEEKLY' | 'MONTHLY'): string {
  const date = new Date(nextRunAt);
  date.setDate(date.getDate() + (frequency === 'WEEKLY' ? 7 : 30));
  return date.toISOString();
}

Deno.serve(async () => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { data: due, error: dueError } = await supabase
    .from('scheduled_transfers')
    .select('id, user_id, recipient_name, amount_cents, frequency, next_run_at')
    .eq('active', true)
    .lte('next_run_at', new Date().toISOString());

  if (dueError) {
    return new Response(JSON.stringify({ error: dueError.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let sent = 0;
  let paused = 0;

  for (const transfer of (due ?? []) as ScheduledTransfer[]) {
    const { data: wallet } = await supabase
      .from('wallets')
      .select('balance_cents')
      .eq('user_id', transfer.user_id)
      .single();

    const hasFunds = (wallet?.balance_cents ?? 0) >= transfer.amount_cents;

    if (hasFunds) {
      await supabase.rpc('adjust_wallet_balance', {
        p_user_id: transfer.user_id,
        p_delta: -transfer.amount_cents,
      });

      await supabase.from('scheduled_transfers').update({
        next_run_at: advance(transfer.next_run_at, transfer.frequency),
      }).eq('id', transfer.id);

      await supabase.from('notifications').insert({
        user_id: transfer.user_id,
        kind: 'transaction',
        title: 'Scheduled payment sent',
        body: `$${(transfer.amount_cents / 100).toFixed(2)} sent to ${transfer.recipient_name} (scheduled payment)`,
      });

      sent += 1;
    } else {
      await supabase.from('scheduled_transfers').update({ active: false }).eq('id', transfer.id);

      await supabase.from('notifications').insert({
        user_id: transfer.user_id,
        kind: 'security',
        title: 'Scheduled payment paused',
        body: `Your $${(transfer.amount_cents / 100).toFixed(2)} payment to ${transfer.recipient_name} was paused — insufficient balance. Turn it back on once you've topped up.`,
      });

      paused += 1;
    }
  }

  return new Response(JSON.stringify({ checked: due?.length ?? 0, sent, paused }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
});
