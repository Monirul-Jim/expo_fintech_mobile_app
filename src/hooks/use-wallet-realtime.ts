import { useEffect } from 'react';

import { supabase } from '@/lib/supabase';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { setWallet } from '@/redux/feature/walletSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';

type WalletRow = {
  balance_cents: number;
  account_number_last4: string;
  account_number: string;
  is_frozen: boolean;
  is_reported_lost: boolean;
};

/** Live balance/frozen-state updates — no manual refresh needed on either side of a transfer. */
export function useWalletRealtime() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectCurrentUser)?.id;

  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`wallet:${userId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'wallets', filter: `user_id=eq.${userId}` },
        (payload) => {
          const row = payload.new as WalletRow;
          dispatch(
            setWallet({
              balanceInCents: row.balance_cents,
              accountNumberLast4: row.account_number_last4,
              accountNumber: row.account_number,
              isFrozen: row.is_frozen,
              isReportedLost: row.is_reported_lost,
            }),
          );
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, dispatch]);
}
