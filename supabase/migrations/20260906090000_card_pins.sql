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
