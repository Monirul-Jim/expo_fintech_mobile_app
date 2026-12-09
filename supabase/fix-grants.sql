-- Fix missing table-level GRANTs.
-- RLS policies restrict *which rows* a role sees, but table-level GRANT is what
-- allows the role to touch the table at all. Without this, Postgres returns
-- 42501 "permission denied" before RLS is even evaluated.
--
-- Run this in the Supabase Dashboard → SQL Editor.

-- bank_accounts
grant select, insert, delete on public.bank_accounts to authenticated;
grant all on public.bank_accounts to service_role;

-- notifications
grant select, insert, update on public.notifications to authenticated;
grant all on public.notifications to service_role;

-- pockets
grant select, insert, update, delete on public.pockets to authenticated;
grant all on public.pockets to service_role;

-- wallets
grant select, update on public.wallets to authenticated;
grant all on public.wallets to service_role;

-- scheduled_transfers
grant select, insert, update, delete on public.scheduled_transfers to authenticated;
grant all on public.scheduled_transfers to service_role;

-- profiles
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;

-- card_pins
grant select, insert, update, delete on public.card_pins to authenticated;
grant all on public.card_pins to service_role;

-- spending_limits
grant select, insert, update, delete on public.spending_limits to authenticated;
grant all on public.spending_limits to service_role;

-- transfers
grant select, insert on public.transfers to authenticated;
grant all on public.transfers to service_role;

-- purchases
grant select, insert on public.purchases to authenticated;
grant all on public.purchases to service_role;

-- money_requests
grant select, insert, update, delete on public.money_requests to authenticated;
grant all on public.money_requests to service_role;

-- saved_recipients
grant select, insert, update, delete on public.saved_recipients to authenticated;
grant all on public.saved_recipients to service_role;

-- kyc_verifications
grant select, insert, update on public.kyc_verifications to authenticated;
grant all on public.kyc_verifications to service_role;
