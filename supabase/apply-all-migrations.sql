-- ===== 20260906000000_kyc_verifications.sql =====
-- Private bucket for KYC document/selfie uploads.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kyc-documents', 'kyc-documents', false, 10485760, array['image/jpeg'])
on conflict (id) do nothing;

-- KYC submissions: one row per user, storing paths to the documents they
-- uploaded to the private `kyc-documents` storage bucket.
create table if not exists public.kyc_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  document_path text not null,
  face_center_path text not null,
  face_left_path text not null,
  face_right_path text not null,
  status text not null default 'submitted' check (status in ('submitted', 'approved', 'rejected')),
  submitted_at timestamptz not null default now()
);

alter table public.kyc_verifications enable row level security;

create policy "Users can insert their own KYC submission"
  on public.kyc_verifications for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can view their own KYC submission"
  on public.kyc_verifications for select
  to authenticated
  using (auth.uid() = user_id);

-- Storage: each user may only read/write objects under a folder named after
-- their own user id, e.g. `${auth.uid()}/document.jpg`.
create policy "Users can upload their own KYC files"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'kyc-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can view their own KYC files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'kyc-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ===== 20260906010000_avatars_bucket.sql =====
-- Public bucket for profile pictures. Public so avatars load directly by URL
-- without generating a signed URL on every screen that shows one.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png'])
on conflict (id) do nothing;

-- Anyone can view avatars (bucket is public), but a user may only write to
-- their own folder, e.g. `${auth.uid()}/avatar.jpg`.
create policy "Users can upload their own avatar"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can replace their own avatar"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Avatars are publicly readable"
  on storage.objects for select
  to public
  using (bucket_id = 'avatars');

-- ===== 20260906020000_bank_accounts.sql =====
-- Linked bank accounts. Only the last 4 digits of the account number are
-- stored — the full number never leaves the client beyond this insert.
create table if not exists public.bank_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  bank_name text not null,
  account_holder_name text not null,
  account_last4 text not null,
  status text not null default 'linked' check (status in ('linked', 'pending', 'failed')),
  linked_at timestamptz not null default now()
);

alter table public.bank_accounts enable row level security;

create policy "Users can view their own bank accounts"
  on public.bank_accounts for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can link their own bank accounts"
  on public.bank_accounts for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can remove their own bank accounts"
  on public.bank_accounts for delete
  to authenticated
  using (auth.uid() = user_id);

-- ===== 20260906030000_notifications.sql =====
-- In-app notifications. Client-created (e.g. "you linked a bank"), scoped to
-- their own user via RLS so no one can read or write another user's feed.
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('transaction', 'security', 'promo')),
  title text not null,
  body text not null,
  read boolean not null default false,
  occurred_at timestamptz not null default now()
);

alter table public.notifications enable row level security;

create policy "Users can view their own notifications"
  on public.notifications for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can create their own notifications"
  on public.notifications for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own notifications"
  on public.notifications for update
  to authenticated
  using (auth.uid() = user_id);

create index if not exists notifications_user_id_occurred_at_idx
  on public.notifications (user_id, occurred_at desc);

-- ===== 20260906040000_pockets.sql =====
-- User-owned savings pockets.
create table if not exists public.pockets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  icon text not null,
  color text not null check (color in ('primary', 'success', 'warning', 'danger')),
  saved_cents bigint not null default 0,
  target_cents bigint,
  created_at timestamptz not null default now()
);

alter table public.pockets enable row level security;

create policy "Users can view their own pockets"
  on public.pockets for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can create their own pockets"
  on public.pockets for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own pockets"
  on public.pockets for update
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can delete their own pockets"
  on public.pockets for delete
  to authenticated
  using (auth.uid() = user_id);

-- Atomic increment so concurrent contributions (e.g. round-up sweeps) can
-- never clobber each other the way a read-then-write from the client could.
create or replace function public.increment_pocket_saved(p_pocket_id uuid, p_amount bigint)
returns public.pockets
language plpgsql
security invoker
as $$
declare
  updated_row public.pockets;
begin
  update public.pockets
  set saved_cents = saved_cents + p_amount
  where id = p_pocket_id and user_id = auth.uid()
  returning * into updated_row;

  return updated_row;
end;
$$;

-- ===== 20260906050000_wallets.sql =====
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

-- ===== 20260906060000_scheduled_transfers.sql =====
-- Recurring send-money schedules. Executed by the process-scheduled-transfers
-- edge function (invoked on a daily cron), not by the client.
create table if not exists public.scheduled_transfers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recipient_id text not null,
  recipient_name text not null,
  amount_cents bigint not null check (amount_cents > 0),
  frequency text not null check (frequency in ('WEEKLY', 'MONTHLY')),
  next_run_at timestamptz not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.scheduled_transfers enable row level security;

create policy "Users can view their own scheduled transfers"
  on public.scheduled_transfers for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can create their own scheduled transfers"
  on public.scheduled_transfers for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own scheduled transfers"
  on public.scheduled_transfers for update
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can delete their own scheduled transfers"
  on public.scheduled_transfers for delete
  to authenticated
  using (auth.uid() = user_id);

create index if not exists scheduled_transfers_due_idx
  on public.scheduled_transfers (next_run_at)
  where active = true;

-- ===== 20260906070000_account_directory.sql =====
-- Gives every wallet a real, full account number (previously only the last 4
-- digits existed, for display only) and a public-safe directory ("profiles")
-- so one user can look another up by account number when sending money —
-- without exposing anything beyond name / account number / bank name.
alter table public.wallets add column if not exists account_number text unique;

create or replace function public.generate_account_number()
returns text
language sql
as $$
  select lpad((floor(random() * 9000000000) + 1000000000)::bigint::text, 10, '0');
$$;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  account_number text not null unique,
  bank_name text,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Deliberately no blanket "select all" policy — a user can only read their
-- own profile row directly. Looking someone else up happens exclusively
-- through find_account_by_number() below, which returns only an exact/
-- prefix match, never the whole directory.
create policy "Users can view their own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = user_id);

-- Replaces the wallet-only trigger: also seeds the account number and the
-- public profile row for a brand-new user.
create or replace function public.handle_new_user_wallet()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_account_number text;
  v_last4 text;
  v_full_name text;
begin
  v_account_number := public.generate_account_number();
  v_last4 := right(v_account_number, 4);
  v_full_name := coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1));

  insert into public.wallets (user_id, balance_cents, account_number_last4, account_number)
  values (new.id, 0, v_last4, v_account_number)
  on conflict (user_id) do nothing;

  insert into public.profiles (user_id, full_name, account_number, bank_name)
  values (new.id, v_full_name, v_account_number, new.raw_user_meta_data->>'bank_name')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

-- Keeps the public profile's name/bank in sync whenever the user updates
-- their metadata (Personal Info screen calling supabase.auth.updateUser).
create or replace function public.handle_user_metadata_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set
    full_name = coalesce(new.raw_user_meta_data->>'full_name', full_name),
    bank_name = new.raw_user_meta_data->>'bank_name',
    updated_at = now()
  where user_id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_metadata_updated on auth.users;
create trigger on_auth_user_metadata_updated
  after update of raw_user_meta_data on auth.users
  for each row execute function public.handle_user_metadata_update();

-- Exact/prefix account-number search, callable by any signed-in user, without
-- granting them raw table access to the whole directory.
create or replace function public.find_account_by_number(p_query text)
returns table (user_id uuid, full_name text, account_number text, bank_name text)
language sql
security definer
set search_path = public
stable
as $$
  select p.user_id, p.full_name, p.account_number, p.bank_name
  from public.profiles p
  where p.account_number like p_query || '%'
    and p.user_id <> auth.uid()
  order by p.account_number
  limit 5;
$$;

revoke all on function public.find_account_by_number(text) from public;
grant execute on function public.find_account_by_number(text) to authenticated;

-- Backfill: give existing wallets/users an account number and profile row.
update public.wallets w
set account_number = gen.new_account_number,
    account_number_last4 = right(gen.new_account_number, 4)
from (
  select user_id, public.generate_account_number() as new_account_number
  from public.wallets
  where account_number is null
) gen
where w.user_id = gen.user_id;

insert into public.profiles (user_id, full_name, account_number, bank_name)
select
  u.id,
  coalesce(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1)),
  w.account_number,
  u.raw_user_meta_data->>'bank_name'
from auth.users u
join public.wallets w on w.user_id = u.id
on conflict (user_id) do nothing;

-- ===== 20260906080000_transfer_funds.sql =====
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

-- ===== 20260906090000_card_pins.sql =====
-- Card PIN storage. Deliberately no RLS SELECT/INSERT/UPDATE policies —
-- this table is unreachable directly by any client; the only way in or out
-- is through the SECURITY DEFINER functions below, so the raw PIN hash is
-- never exposed to a client even for the PIN's own owner.
create extension if not exists pgcrypto;

create table if not exists public.card_pins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  pin_hash text not null,
  updated_at timestamptz not null default now()
);

alter table public.card_pins enable row level security;

create or replace function public.set_card_pin(p_pin text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;
  if p_pin !~ '^[0-9]{4}$' then
    raise exception 'PIN must be exactly 4 digits';
  end if;

  insert into public.card_pins (user_id, pin_hash, updated_at)
  values (auth.uid(), crypt(p_pin, gen_salt('bf')), now())
  on conflict (user_id) do update set pin_hash = excluded.pin_hash, updated_at = now();
end;
$$;

create or replace function public.verify_card_pin(p_pin text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
stable
as $$
declare
  v_hash text;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select pin_hash into v_hash from public.card_pins where user_id = auth.uid();
  if v_hash is null then
    return false;
  end if;

  return v_hash = crypt(p_pin, v_hash);
end;
$$;

create or replace function public.has_card_pin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.card_pins where user_id = auth.uid());
$$;

revoke all on function public.set_card_pin(text) from public;
revoke all on function public.verify_card_pin(text) from public;
revoke all on function public.has_card_pin() from public;
grant execute on function public.set_card_pin(text) to authenticated;
grant execute on function public.verify_card_pin(text) to authenticated;
grant execute on function public.has_card_pin() to authenticated;

-- ===== 20260906090001_fix_card_pin_search_path.sql =====
-- pgcrypto's crypt()/gen_salt() live in the `extensions` schema on this
-- project, not `public` — the previous migration's search_path missed it.
create or replace function public.set_card_pin(p_pin text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;
  if p_pin !~ '^[0-9]{4}$' then
    raise exception 'PIN must be exactly 4 digits';
  end if;

  insert into public.card_pins (user_id, pin_hash, updated_at)
  values (auth.uid(), crypt(p_pin, gen_salt('bf')), now())
  on conflict (user_id) do update set pin_hash = excluded.pin_hash, updated_at = now();
end;
$$;

create or replace function public.verify_card_pin(p_pin text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
stable
as $$
declare
  v_hash text;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select pin_hash into v_hash from public.card_pins where user_id = auth.uid();
  if v_hash is null then
    return false;
  end if;

  return v_hash = crypt(p_pin, v_hash);
end;
$$;

-- ===== 20260906100000_spending_limits.sql =====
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

-- ===== 20260906110000_list_my_transfers.sql =====
-- Returns the caller's own transfer history with the counterparty's name
-- resolved — done server-side because `profiles` intentionally has no
-- "view anyone" policy (it would let users scrape the whole directory).
-- This function only ever reveals the name of someone the caller has
-- actually sent to or received from.
create or replace function public.list_my_transfers()
returns table (
  id uuid,
  counterparty_name text,
  amount_cents bigint,
  direction text,
  created_at timestamptz
)
language sql
security definer
set search_path = public
stable
as $$
  select
    t.id,
    case when t.sender_id = auth.uid() then rp.full_name else sp.full_name end as counterparty_name,
    t.amount_cents,
    case when t.sender_id = auth.uid() then 'DEBIT' else 'CREDIT' end as direction,
    t.created_at
  from public.transfers t
  left join public.profiles sp on sp.user_id = t.sender_id
  left join public.profiles rp on rp.user_id = t.recipient_id
  where t.sender_id = auth.uid() or t.recipient_id = auth.uid()
  order by t.created_at desc
  limit 100;
$$;

revoke all on function public.list_my_transfers() from public;
grant execute on function public.list_my_transfers() to authenticated;

-- ===== 20260906120000_merchant_purchases.sql =====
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

-- ===== 20260906130000_declined_purchases.sql =====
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

-- ===== 20260906140000_card_freeze.sql =====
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

-- ===== 20260906150000_top_up_wallet.sql =====
-- Adding money is blocked while the card is frozen/reported too — not just
-- sending. SECURITY INVOKER + the existing "update own wallet" RLS policy
-- keeps this scoped to the caller's own wallet.
create or replace function public.top_up_wallet(p_amount_cents bigint)
returns public.wallets
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_is_frozen boolean;
  updated_row public.wallets;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  if p_amount_cents <= 0 then
    raise exception 'Amount must be positive';
  end if;

  select is_frozen into v_is_frozen from public.wallets where user_id = v_user_id;
  if coalesce(v_is_frozen, false) then
    raise exception 'Your card is frozen. Unfreeze it in Cards to add money.';
  end if;

  update public.wallets
  set balance_cents = balance_cents + p_amount_cents, updated_at = now()
  where user_id = v_user_id
  returning * into updated_row;

  return updated_row;
end;
$$;

revoke all on function public.top_up_wallet(bigint) from public;
grant execute on function public.top_up_wallet(bigint) to authenticated;

-- ===== 20260906160000_transfer_reversals.sql =====
-- Simulates real-world delayed settlement: a transfer to a recipient whose
-- account is frozen still succeeds immediately (the sender sees it as sent,
-- balance debited, notified) — but a later background sweep
-- (process-transfer-reversals edge function) finds it, reverses it (money
-- back to the sender), and notifies them again. transfer_funds() itself is
-- deliberately left unchanged — it never checks the recipient's frozen
-- state, only the sender's, so the initial "success" path still works.
alter table public.transfers add column if not exists status text not null default 'completed'
  check (status in ('completed', 'reversed'));
alter table public.transfers add column if not exists reversed_at timestamptz;
alter table public.transfers add column if not exists reversal_reason text;

create index if not exists transfers_status_idx on public.transfers (status) where status = 'completed';

-- Surface reversal status in the activity feed.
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
    t.status,
    t.reversal_reason as decline_reason,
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

-- ===== 20260906170000_money_requests_and_saved_recipients.sql =====
-- ============================================================
-- Money requests: "Request money" becomes real — persisted, with
-- notifications, and acceptance actually moves real funds via transfer_funds().
-- ============================================================
create table if not exists public.money_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  payer_id uuid not null references auth.users(id) on delete cascade,
  amount_cents bigint not null check (amount_cents > 0),
  note text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

alter table public.money_requests enable row level security;

create policy "Requester or payer can view a request"
  on public.money_requests for select
  to authenticated
  using (auth.uid() = requester_id or auth.uid() = payer_id);

create index if not exists money_requests_payer_idx on public.money_requests (payer_id, status);
create index if not exists money_requests_requester_idx on public.money_requests (requester_id, status);

-- All writes go through these SECURITY DEFINER functions so a request can
-- only ever be created by its requester, and only responded to by its payer.
create or replace function public.create_money_request(p_payer_id uuid, p_amount_cents bigint, p_note text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_requester_id uuid := auth.uid();
  v_requester_name text;
  v_request_id uuid;
begin
  if v_requester_id is null then
    raise exception 'Not authenticated';
  end if;
  if v_requester_id = p_payer_id then
    raise exception 'You cannot request money from yourself';
  end if;
  if p_amount_cents <= 0 then
    raise exception 'Amount must be positive';
  end if;

  insert into public.money_requests (requester_id, payer_id, amount_cents, note)
  values (v_requester_id, p_payer_id, p_amount_cents, nullif(p_note, ''))
  returning id into v_request_id;

  select full_name into v_requester_name from public.profiles where user_id = v_requester_id;

  insert into public.notifications (user_id, kind, title, body)
  values (
    p_payer_id,
    'transaction',
    'Money request',
    format('%s requested $%s from you', coalesce(v_requester_name, 'A NexaPay user'), to_char(p_amount_cents / 100.0, 'FM999999990.00'))
  );

  return v_request_id;
end;
$$;

create or replace function public.respond_to_money_request(p_request_id uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_request public.money_requests;
  v_payer_name text;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_request from public.money_requests where id = p_request_id for update;
  if v_request is null then
    raise exception 'Request not found';
  end if;
  if v_request.payer_id <> v_user_id then
    raise exception 'Only the requested payer can respond to this request';
  end if;
  if v_request.status <> 'pending' then
    raise exception 'This request has already been resolved';
  end if;

  if p_accept then
    -- Runs transfer_funds() as this same caller (the payer) — every real
    -- check (frozen card, spending limits, balance) applies exactly as if
    -- they'd sent the money directly.
    perform public.transfer_funds(v_request.requester_id, v_request.amount_cents);

    update public.money_requests
    set status = 'accepted', resolved_at = now()
    where id = p_request_id;
  else
    update public.money_requests
    set status = 'declined', resolved_at = now()
    where id = p_request_id;

    select full_name into v_payer_name from public.profiles where user_id = v_user_id;

    insert into public.notifications (user_id, kind, title, body)
    values (
      v_request.requester_id,
      'transaction',
      'Request declined',
      format('%s declined your request for $%s', coalesce(v_payer_name, 'A NexaPay user'), to_char(v_request.amount_cents / 100.0, 'FM999999990.00'))
    );
  end if;
end;
$$;

create or replace function public.cancel_money_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_request public.money_requests;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_request from public.money_requests where id = p_request_id for update;
  if v_request is null then
    raise exception 'Request not found';
  end if;
  if v_request.requester_id <> v_user_id then
    raise exception 'Only the requester can cancel this request';
  end if;
  if v_request.status <> 'pending' then
    raise exception 'This request has already been resolved';
  end if;

  update public.money_requests
  set status = 'cancelled', resolved_at = now()
  where id = p_request_id;
end;
$$;

-- Both sides of a request, with the other party's name resolved server-side
-- (same reasoning as list_my_activity — profiles has no "view anyone" policy).
create or replace function public.list_my_money_requests()
returns table (
  id uuid,
  direction text,
  counterparty_name text,
  amount_cents bigint,
  note text,
  status text,
  created_at timestamptz
)
language sql
security definer
set search_path = public
stable
as $$
  select
    r.id,
    case when r.requester_id = auth.uid() then 'outgoing' else 'incoming' end as direction,
    case when r.requester_id = auth.uid() then pp.full_name else rp.full_name end as counterparty_name,
    r.amount_cents,
    r.note,
    r.status,
    r.created_at
  from public.money_requests r
  left join public.profiles rp on rp.user_id = r.requester_id
  left join public.profiles pp on pp.user_id = r.payer_id
  where r.requester_id = auth.uid() or r.payer_id = auth.uid()
  order by r.created_at desc
  limit 100;
$$;

revoke all on function public.create_money_request(uuid, bigint, text) from public;
revoke all on function public.respond_to_money_request(uuid, boolean) from public;
revoke all on function public.cancel_money_request(uuid) from public;
revoke all on function public.list_my_money_requests() from public;
grant execute on function public.create_money_request(uuid, bigint, text) to authenticated;
grant execute on function public.respond_to_money_request(uuid, boolean) to authenticated;
grant execute on function public.cancel_money_request(uuid) to authenticated;
grant execute on function public.list_my_money_requests() to authenticated;

-- ============================================================
-- Saved recipients: a per-user address book for Send Money, so a searched
-- account can be saved and picked with one tap next time instead of
-- retyping the account number.
-- ============================================================
create table if not exists public.saved_recipients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (owner_id, recipient_id)
);

alter table public.saved_recipients enable row level security;

create policy "Users can view their own saved recipients"
  on public.saved_recipients for select
  to authenticated
  using (auth.uid() = owner_id);

create policy "Users can save their own recipients"
  on public.saved_recipients for insert
  to authenticated
  with check (auth.uid() = owner_id);

create policy "Users can remove their own saved recipients"
  on public.saved_recipients for delete
  to authenticated
  using (auth.uid() = owner_id);

-- Resolves each saved recipient's current name/account/bank server-side —
-- same reasoning as list_my_activity/list_my_money_requests.
create or replace function public.list_saved_recipients()
returns table (
  recipient_id uuid,
  full_name text,
  account_number text,
  bank_name text,
  saved_at timestamptz
)
language sql
security definer
set search_path = public
stable
as $$
  select p.user_id, p.full_name, p.account_number, p.bank_name, s.created_at
  from public.saved_recipients s
  join public.profiles p on p.user_id = s.recipient_id
  where s.owner_id = auth.uid()
  order by s.created_at desc;
$$;

revoke all on function public.list_saved_recipients() from public;
grant execute on function public.list_saved_recipients() to authenticated;

-- ===== 20260906180000_money_request_notifications.sql =====
-- Cancelling a request should tell the payer it's gone too — otherwise a
-- pending request they saw would just silently vanish with no explanation.
create or replace function public.cancel_money_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_request public.money_requests;
  v_requester_name text;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_request from public.money_requests where id = p_request_id for update;
  if v_request is null then
    raise exception 'Request not found';
  end if;
  if v_request.requester_id <> v_user_id then
    raise exception 'Only the requester can cancel this request';
  end if;
  if v_request.status <> 'pending' then
    raise exception 'This request has already been resolved';
  end if;

  update public.money_requests
  set status = 'cancelled', resolved_at = now()
  where id = p_request_id;

  select full_name into v_requester_name from public.profiles where user_id = v_user_id;

  insert into public.notifications (user_id, kind, title, body)
  values (
    v_request.payer_id,
    'transaction',
    'Request cancelled',
    format('%s cancelled their $%s request', coalesce(v_requester_name, 'A NexaPay user'), to_char(v_request.amount_cents / 100.0, 'FM999999990.00'))
  );
end;
$$;

revoke all on function public.cancel_money_request(uuid) from public;
grant execute on function public.cancel_money_request(uuid) to authenticated;

-- ===== 20260906190000_enable_realtime.sql =====
-- Enables live client updates (no manual refresh) for balance, notifications,
-- and activity — both the sender's and the recipient's clients pick up
-- changes the moment they happen server-side.
alter publication supabase_realtime add table public.wallets;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.transfers;
alter publication supabase_realtime add table public.purchases;

