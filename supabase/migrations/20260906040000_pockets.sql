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
