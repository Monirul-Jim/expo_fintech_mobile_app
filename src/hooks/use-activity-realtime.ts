import { useEffect } from 'react';

import { supabase } from '@/lib/supabase';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { setRealTransactions } from '@/redux/feature/transactionsSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { listMyActivity } from '@/services/transfer-service';

/**
 * Live activity feed — a transfer or purchase involving you (sent, received,
 * settled, reversed) refreshes Activity/Recent instantly, no refresh needed.
 * No column filter is used for `transfers` (sender_id/recipient_id can't be
 * expressed as one equality filter) — Realtime enforces the table's RLS
 * policies per subscriber, so only rows this user is allowed to see arrive.
 */
export function useActivityRealtime() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectCurrentUser)?.id;

  useEffect(() => {
    if (!userId) return;

    const refresh = () => {
      listMyActivity()
        .then((transactions) => dispatch(setRealTransactions(transactions)))
        .catch(() => {});
    };

    const channel = supabase
      .channel(`activity:${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transfers' }, refresh)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'purchases', filter: `user_id=eq.${userId}` },
        refresh,
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, dispatch]);
}
