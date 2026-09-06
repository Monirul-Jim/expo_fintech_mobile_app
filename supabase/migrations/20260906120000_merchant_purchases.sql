-- Merchant/demo purchases (e.g. "Scan to pay" against a random real-world QR
-- code, not another NexaPay user). Debit-only — there's no real merchant
-- account to credit, unlike transfer_funds()'s real P2P transfers.
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  merchant_name text not null,
  amount_cents bigint not null check (amount_cents > 0),
  created_at timestamptz not null default now()
);

alter table public.purchases enable row level security;

create policy "Users can view their own purchases"
  on public.purchases for select
  to authenticated
  using (auth.uid() = user_id);

create index if not exists purchases_user_created_idx on public.purchases (user_id, created_at);

create or replace function public.record_purchase(p_merchant_name text, p_amount_cents bigint)
returns void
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

  if v_daily_limit is not null then
    select coalesce(sum(amount_cents), 0) into v_daily_spent
    from (
      select amount_cents from public.transfers
      where sender_id = v_user_id and created_at >= date_trunc('day', now())
      union all
      select amount_cents from public.purchases
      where user_id = v_user_id and created_at >= date_trunc('day', now())
    ) spent;

    if v_daily_spent + p_amount_cents > v_daily_limit then
      raise exception 'This would exceed your daily spending limit';
    end if;
  end if;

  if v_monthly_limit is not null then
    select coalesce(sum(amount_cents), 0) into v_monthly_spent
    from (
      select amount_cents from public.transfers
      where sender_id = v_user_id and created_at >= date_trunc('month', now())
      union all
      select amount_cents from public.purchases
      where user_id = v_user_id and created_at >= date_trunc('month', now())
    ) spent;

    if v_monthly_spent + p_amount_cents > v_monthly_limit then
      raise exception 'This would exceed your monthly spending limit';
    end if;
  end if;

  select balance_cents into v_balance
  from public.wallets
  where user_id = v_user_id
  for update;

  if v_balance is null then
    raise exception 'Wallet not found';
  end if;

  if v_balance < p_amount_cents then
    raise exception 'Insufficient balance';
  end if;

  update public.wallets
  set balance_cents = balance_cents - p_amount_cents, updated_at = now()
  where user_id = v_user_id;

  insert into public.purchases (user_id, merchant_name, amount_cents)
  values (v_user_id, p_merchant_name, p_amount_cents);
end;
$$;

revoke all on function public.record_purchase(text, bigint) from public;
grant execute on function public.record_purchase(text, bigint) to authenticated;

-- transfer_funds() must count purchases too when checking limits, so a
-- send-money transfer and a card-style purchase share the same daily/monthly
-- cap instead of each silently getting their own allowance.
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
      where user_id = v_sender_id and created_at >= date_trunc('day', now())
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
      where user_id = v_sender_id and created_at >= date_trunc('month', now())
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

-- Unified activity feed: real P2P transfers (sent/received) + merchant
-- purchases, in one ordered list.
create or replace function public.list_my_activity()
returns table (
  id uuid,
  kind text,
  counterparty_name text,
  amount_cents bigint,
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
    p.created_at
  from public.purchases p
  where p.user_id = auth.uid()

  order by created_at desc
  limit 100;
$$;

revoke all on function public.list_my_activity() from public;
grant execute on function public.list_my_activity() to authenticated;
