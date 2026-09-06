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
