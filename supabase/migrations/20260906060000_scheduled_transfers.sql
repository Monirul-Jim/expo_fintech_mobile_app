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
