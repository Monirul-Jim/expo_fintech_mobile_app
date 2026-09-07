-- Cancelling a request should tell the payer it's gone too — otherwise a
-- pending request they saw would just silently vanish with no explanation.
create or replace function public.cancel_money_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_request public.money_requests;
  v_requester_name text;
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

  select full_name into v_requester_name from public.profiles where user_id = v_user_id;

  insert into public.notifications (user_id, kind, title, body)
  values (
    v_request.payer_id,
    'transaction',
    'Request cancelled',
    format('%s cancelled their $%s request', coalesce(v_requester_name, 'A NexaPay user'), to_char(v_request.amount_cents / 100.0, 'FM999999990.00'))
  );
end;
$$;

revoke all on function public.cancel_money_request(uuid) from public;
grant execute on function public.cancel_money_request(uuid) to authenticated;
