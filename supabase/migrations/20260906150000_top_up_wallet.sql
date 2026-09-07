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
