// Supabase Edge Function: reverses completed transfers whose recipient's
// account is frozen — simulating a real payment rail's delayed settlement
// bounce-back (e.g. an ACH return for a closed/frozen account). The initial
// transfer already succeeded for the sender; this runs later and claws the
// money back, notifying the sender that it was returned.
import { createClient } from 'jsr:@supabase/supabase-js@2';

Deno.serve(async () => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { data: frozenWallets, error: frozenError } = await supabase
    .from('wallets')
    .select('user_id')
    .eq('is_frozen', true);

  if (frozenError) {
    return new Response(JSON.stringify({ error: frozenError.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const frozenUserIds = (frozenWallets ?? []).map((w) => w.user_id);
  if (frozenUserIds.length === 0) {
    return new Response(JSON.stringify({ checked: 0, reversed: 0 }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { data: transfers, error: transfersError } = await supabase
    .from('transfers')
    .select('id, sender_id, recipient_id, amount_cents')
    .eq('status', 'completed')
    .in('recipient_id', frozenUserIds);

  if (transfersError) {
    return new Response(JSON.stringify({ error: transfersError.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let reversed = 0;

  for (const transfer of transfers ?? []) {
    const reason = 'Recipient account is frozen';

    // Claw back from the recipient, return to the sender.
    await supabase.rpc('adjust_wallet_balance', {
      p_user_id: transfer.recipient_id,
      p_delta: -transfer.amount_cents,
    });
    await supabase.rpc('adjust_wallet_balance', {
      p_user_id: transfer.sender_id,
      p_delta: transfer.amount_cents,
    });

    await supabase
      .from('transfers')
      .update({ status: 'reversed', reversed_at: new Date().toISOString(), reversal_reason: reason })
      .eq('id', transfer.id);

    await supabase.from('notifications').insert({
      user_id: transfer.sender_id,
      kind: 'transaction',
      title: 'Payment returned',
      body: `$${(transfer.amount_cents / 100).toFixed(2)} was returned to your balance — the recipient's account is frozen.`,
    });

    reversed += 1;
  }

  return new Response(JSON.stringify({ checked: transfers?.length ?? 0, reversed }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
});
