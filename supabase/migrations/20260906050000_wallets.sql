-- Real, server-owned wallet balance (previously only existed in local Redux
-- state). Every user gets one row, created automatically on signup.
create table if not exists public.wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance_cents bigint not null default 0,
  account_number_last4 text not null,
  updated_at timestamptz not null default now()
);

alter table public.wallets enable row level security;

create policy "Users can view their own wallet"
  on public.wallets for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can update their own wallet"
  on public.wallets for update
  to authenticated
  using (auth.uid() = user_id);

-- SECURITY INVOKER so normal RLS applies for client calls (can only touch
-- their own row), while the service-role key used by the scheduled-transfers
-- cron job naturally bypasses RLS and can adjust any user's wallet.
create or replace function public.adjust_wallet_balance(p_user_id uuid, p_delta bigint)
returns public.wallets
language plpgsql
security invoker
as $$
declare
  updated_row public.wallets;
begin
  update public.wallets
  set balance_cents = balance_cents + p_delta, updated_at = now()
  where user_id = p_user_id
  returning * into updated_row;

  return updated_row;
end;
$$;

create or replace function public.handle_new_user_wallet()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.wallets (user_id, balance_cents, account_number_last4)
  values (new.id, 0, lpad((floor(random() * 10000))::text, 4, '0'))
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_wallet on auth.users;
create trigger on_auth_user_created_wallet
  after insert on auth.users
  for each row execute function public.handle_new_user_wallet();

-- Backfill wallets for accounts created before this migration existed.
insert into public.wallets (user_id, balance_cents, account_number_last4)
select id, 0, lpad((floor(random() * 10000))::text, 4, '0')
from auth.users
on conflict (user_id) do nothing;
