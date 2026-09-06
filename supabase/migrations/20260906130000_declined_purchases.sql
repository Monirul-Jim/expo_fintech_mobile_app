-- Declined payments should still show up in the user's own activity feed —
-- like a real bank statement listing failed attempts, not just successes.
-- record_purchase() now always inserts a row (completed or declined) instead
-- of raising an exception that would roll back everything, including the log.
alter table public.purchases add column if not exists status text not null default 'completed'
  check (status in ('completed', 'declined'));
alter table public.purchases add column if not exists decline_reason text;

drop function if exists public.record_purchase(text, bigint);

create function public.record_purchase(p_merchant_name text, p_amount_cents bigint)
returns table (success boolean, message text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_balance bigint;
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

-- Surface status/decline_reason in the activity feed.
drop function if exists public.list_my_activity();

create function public.list_my_activity()
returns table (
  id uuid,
  kind text,
  counterparty_name text,
  amount_cents bigint,
  status text,
  decline_reason text,
  created_at timestamptz
)
language sql
security definer
set search_path = public
stable
as $$
  select
    t.id,
    case when t.sender_id = auth.uid() then 'transfer_sent' else 'transfer_received' end as kind,
    case when t.sender_id = auth.uid() then rp.full_name else sp.full_name end as counterparty_name,
    t.amount_cents,
    'completed' as status,
    null::text as decline_reason,
    t.created_at
  from public.transfers t
  left join public.profiles sp on sp.user_id = t.sender_id
  left join public.profiles rp on rp.user_id = t.recipient_id
  where t.sender_id = auth.uid() or t.recipient_id = auth.uid()

  union all

  select
    p.id,
    'purchase' as kind,
    p.merchant_name as counterparty_name,
    p.amount_cents,
    p.status,
    p.decline_reason,
    p.created_at
  from public.purchases p
  where p.user_id = auth.uid()

  order by created_at desc
  limit 100;
$$;

revoke all on function public.list_my_activity() from public;
grant execute on function public.list_my_activity() to authenticated;
