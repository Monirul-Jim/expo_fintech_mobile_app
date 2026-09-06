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
