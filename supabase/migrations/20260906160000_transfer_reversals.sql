-- Simulates real-world delayed settlement: a transfer to a recipient whose
-- account is frozen still succeeds immediately (the sender sees it as sent,
-- balance debited, notified) — but a later background sweep
-- (process-transfer-reversals edge function) finds it, reverses it (money
-- back to the sender), and notifies them again. transfer_funds() itself is
-- deliberately left unchanged — it never checks the recipient's frozen
-- state, only the sender's, so the initial "success" path still works.
alter table public.transfers add column if not exists status text not null default 'completed'
  check (status in ('completed', 'reversed'));
alter table public.transfers add column if not exists reversed_at timestamptz;
alter table public.transfers add column if not exists reversal_reason text;

create index if not exists transfers_status_idx on public.transfers (status) where status = 'completed';

-- Surface reversal status in the activity feed.
drop function if exists public.list_my_activity();

create function public.list_my_activity()
returns table (
  id uuid,
  kind text,
  counterparty_name text,
  amount_cents bigint,
  status text,
  decline_reason text,
  created_at timestamptz
)
language sql
security definer
set search_path = public
stable
as $$
  select
    t.id,
    case when t.sender_id = auth.uid() then 'transfer_sent' else 'transfer_received' end as kind,
    case when t.sender_id = auth.uid() then rp.full_name else sp.full_name end as counterparty_name,
    t.amount_cents,
    t.status,
    t.reversal_reason as decline_reason,
    t.created_at
  from public.transfers t
  left join public.profiles sp on sp.user_id = t.sender_id
  left join public.profiles rp on rp.user_id = t.recipient_id
  where t.sender_id = auth.uid() or t.recipient_id = auth.uid()

  union all

  select
    p.id,
    'purchase' as kind,
    p.merchant_name as counterparty_name,
    p.amount_cents,
    p.status,
    p.decline_reason,
    p.created_at
  from public.purchases p
  where p.user_id = auth.uid()

  order by created_at desc
  limit 100;
$$;

revoke all on function public.list_my_activity() from public;
grant execute on function public.list_my_activity() to authenticated;
