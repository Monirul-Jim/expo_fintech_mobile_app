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
