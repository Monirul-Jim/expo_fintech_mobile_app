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
