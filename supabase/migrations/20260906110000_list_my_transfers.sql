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
