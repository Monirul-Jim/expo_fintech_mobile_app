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
