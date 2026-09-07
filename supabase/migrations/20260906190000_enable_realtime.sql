-- Enables live client updates (no manual refresh) for balance, notifications,
-- and activity — both the sender's and the recipient's clients pick up
-- changes the moment they happen server-side.
alter publication supabase_realtime add table public.wallets;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.transfers;
alter publication supabase_realtime add table public.purchases;
