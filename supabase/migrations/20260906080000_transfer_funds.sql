-- Atomic P2P transfer between two real NexaPay wallets: debits the caller,
-- credits the recipient, and notifies the recipient — all inside one
-- SECURITY DEFINER transaction so a client can never credit someone else's
-- wallet directly (RLS on `wallets` only allows updating your own row).
create or replace function public.transfer_funds(p_recipient_id uuid, p_amount_cents bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sender_id uuid := auth.uid();
  v_sender_balance bigint;
  v_sender_name text;
begin
  if v_sender_id is null then
    raise exception 'Not authenticated';
  end if;

  if v_sender_id = p_recipient_id then
    raise exception 'You cannot send money to yourself';
  end if;

  if p_amount_cents <= 0 then
    raise exception 'Amount must be positive';
  end if;

  select balance_cents into v_sender_balance
  from public.wallets
  where user_id = v_sender_id
  for update;

  if v_sender_balance is null then
    raise exception 'Sender wallet not found';
  end if;

  if v_sender_balance < p_amount_cents then
    raise exception 'Insufficient balance';
  end if;

  update public.wallets
  set balance_cents = balance_cents - p_amount_cents, updated_at = now()
  where user_id = v_sender_id;

  update public.wallets
  set balance_cents = balance_cents + p_amount_cents, updated_at = now()
  where user_id = p_recipient_id;

  select full_name into v_sender_name from public.profiles where user_id = v_sender_id;

  insert into public.notifications (user_id, kind, title, body)
  values (
    p_recipient_id,
    'transaction',
    'Money received',
    format('You received $%s from %s', to_char(p_amount_cents / 100.0, 'FM999999990.00'), coalesce(v_sender_name, 'a NexaPay user'))
  );
end;
$$;

revoke all on function public.transfer_funds(uuid, bigint) from public;
grant execute on function public.transfer_funds(uuid, bigint) to authenticated;
