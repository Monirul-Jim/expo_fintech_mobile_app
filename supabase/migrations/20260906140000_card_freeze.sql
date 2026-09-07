-- A frozen/reported card blocks all money movement — enforced server-side
-- in both transfer_funds() and record_purchase(), not just hidden in the UI.
alter table public.wallets add column if not exists is_frozen boolean not null default false;
alter table public.wallets add column if not exists is_reported_lost boolean not null default false;
alter table public.wallets add column if not exists frozen_at timestamptz;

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
  v_sender_frozen boolean;
  v_daily_limit bigint;
  v_monthly_limit bigint;
  v_daily_spent bigint;
  v_monthly_spent bigint;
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

  select is_frozen into v_sender_frozen from public.wallets where user_id = v_sender_id;
  if coalesce(v_sender_frozen, false) then
    raise exception 'Your card is frozen. Unfreeze it in Cards to send money.';
  end if;

  select daily_limit_cents, monthly_limit_cents
  into v_daily_limit, v_monthly_limit
  from public.spending_limits
  where user_id = v_sender_id;

  if v_daily_limit is not null then
    select coalesce(sum(amount_cents), 0) into v_daily_spent
    from (
      select amount_cents from public.transfers
      where sender_id = v_sender_id and created_at >= date_trunc('day', now())
      union all
      select amount_cents from public.purchases
      where user_id = v_sender_id and status = 'completed' and created_at >= date_trunc('day', now())
    ) spent;

    if v_daily_spent + p_amount_cents > v_daily_limit then
      raise exception 'This would exceed your daily spending limit';
    end if;
  end if;

  if v_monthly_limit is not null then
    select coalesce(sum(amount_cents), 0) into v_monthly_spent
    from (
      select amount_cents from public.transfers
      where sender_id = v_sender_id and created_at >= date_trunc('month', now())
      union all
      select amount_cents from public.purchases
      where user_id = v_sender_id and status = 'completed' and created_at >= date_trunc('month', now())
    ) spent;

    if v_monthly_spent + p_amount_cents > v_monthly_limit then
      raise exception 'This would exceed your monthly spending limit';
    end if;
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

  insert into public.transfers (sender_id, recipient_id, amount_cents)
  values (v_sender_id, p_recipient_id, p_amount_cents);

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

create or replace function public.record_purchase(p_merchant_name text, p_amount_cents bigint)
returns table (success boolean, message text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_balance bigint;
  v_is_frozen boolean;
  v_daily_limit bigint;
  v_monthly_limit bigint;
  v_daily_spent bigint;
  v_monthly_spent bigint;
  v_decline_reason text;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  if p_amount_cents <= 0 then
    raise exception 'Amount must be positive';
  end if;

  select is_frozen into v_is_frozen from public.wallets where user_id = v_user_id;
  if coalesce(v_is_frozen, false) then
    v_decline_reason := 'Your card is frozen';
  end if;

  select daily_limit_cents, monthly_limit_cents
  into v_daily_limit, v_monthly_limit
  from public.spending_limits
  where user_id = v_user_id;

  if v_decline_reason is null and v_daily_limit is not null then
    select coalesce(sum(amount_cents), 0) into v_daily_spent
    from (
      select amount_cents from public.transfers
      where sender_id = v_user_id and created_at >= date_trunc('day', now())
      union all
      select amount_cents from public.purchases
      where user_id = v_user_id and status = 'completed' and created_at >= date_trunc('day', now())
    ) spent;

    if v_daily_spent + p_amount_cents > v_daily_limit then
      v_decline_reason := 'This would exceed your daily spending limit';
    end if;
  end if;

  if v_decline_reason is null and v_monthly_limit is not null then
    select coalesce(sum(amount_cents), 0) into v_monthly_spent
    from (
      select amount_cents from public.transfers
      where sender_id = v_user_id and created_at >= date_trunc('month', now())
      union all
      select amount_cents from public.purchases
      where user_id = v_user_id and status = 'completed' and created_at >= date_trunc('month', now())
    ) spent;

    if v_monthly_spent + p_amount_cents > v_monthly_limit then
      v_decline_reason := 'This would exceed your monthly spending limit';
    end if;
  end if;

  if v_decline_reason is null then
    select balance_cents into v_balance
    from public.wallets
    where user_id = v_user_id
    for update;

    if v_balance is null then
      raise exception 'Wallet not found';
    end if;

    if v_balance < p_amount_cents then
      v_decline_reason := 'Insufficient balance';
    end if;
  end if;

  if v_decline_reason is not null then
    insert into public.purchases (user_id, merchant_name, amount_cents, status, decline_reason)
    values (v_user_id, p_merchant_name, p_amount_cents, 'declined', v_decline_reason);

    return query select false, v_decline_reason;
    return;
  end if;

  update public.wallets
  set balance_cents = balance_cents - p_amount_cents, updated_at = now()
  where user_id = v_user_id;

  insert into public.purchases (user_id, merchant_name, amount_cents, status)
  values (v_user_id, p_merchant_name, p_amount_cents, 'completed');

  return query select true, 'ok';
end;
$$;

revoke all on function public.record_purchase(text, bigint) from public;
grant execute on function public.record_purchase(text, bigint) to authenticated;
