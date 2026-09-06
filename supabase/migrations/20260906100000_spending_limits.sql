-- Real spending limits, enforced inside transfer_funds() itself (so both
-- Send Money and Pay-via-QR — which both ultimately call the same function —
-- are covered by a single check that can't be bypassed client-side).
-- A NULL limit means "no limit set" for that period.
create table if not exists public.spending_limits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_limit_cents bigint,
  monthly_limit_cents bigint,
  updated_at timestamptz not null default now()
);

alter table public.spending_limits enable row level security;

create policy "Users can view their own spending limits"
  on public.spending_limits for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can set their own spending limits"
  on public.spending_limits for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own spending limits"
  on public.spending_limits for update
  to authenticated
  using (auth.uid() = user_id);

-- A real ledger of completed transfers, needed to know how much a user has
-- actually sent today/this month. Written only by transfer_funds() — no
-- client can insert into it directly.
create table if not exists public.transfers (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  amount_cents bigint not null,
  created_at timestamptz not null default now()
);

alter table public.transfers enable row level security;

create policy "Users can view transfers they sent or received"
  on public.transfers for select
  to authenticated
  using (auth.uid() = sender_id or auth.uid() = recipient_id);

create index if not exists transfers_sender_created_idx on public.transfers (sender_id, created_at);

-- Re-create transfer_funds with limit enforcement + ledger insert.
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
    from public.transfers
    where sender_id = v_sender_id and created_at >= date_trunc('day', now());

    if v_daily_spent + p_amount_cents > v_daily_limit then
      raise exception 'This would exceed your daily spending limit';
    end if;
  end if;

  if v_monthly_limit is not null then
    select coalesce(sum(amount_cents), 0) into v_monthly_spent
    from public.transfers
    where sender_id = v_sender_id and created_at >= date_trunc('month', now());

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
