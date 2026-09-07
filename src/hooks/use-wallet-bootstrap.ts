import { useEffect } from 'react';

import { selectCurrentUser } from '@/redux/feature/authSlice';
import { resetWallet, setWallet } from '@/redux/feature/walletSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { getWallet } from '@/services/wallet-service';

/** Loads the signed-in user's real wallet balance from Supabase, and clears it on logout. */
export function useWalletBootstrap() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectCurrentUser)?.id;

  useEffect(() => {
    if (!userId) {
      dispatch(resetWallet());
      return;
    }

    let isMounted = true;
    getWallet(userId).then((wallet) => {
      if (isMounted) {
        dispatch(
          setWallet({
            balanceInCents: wallet.balanceCents,
            accountNumberLast4: wallet.accountNumberLast4,
            accountNumber: wallet.accountNumber,
            isFrozen: wallet.isFrozen,
            isReportedLost: wallet.isReportedLost,
          }),
        );
      }
    });
    return () => {
      isMounted = false;
    };
  }, [userId, dispatch]);
}
