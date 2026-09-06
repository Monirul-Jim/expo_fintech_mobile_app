import { useEffect } from 'react';

import { selectCurrentUser } from '@/redux/feature/authSlice';
import { resetRealTransactions, setRealTransactions } from '@/redux/feature/transactionsSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { listMyActivity } from '@/services/transfer-service';

/** Loads the signed-in user's real activity (transfers + purchases) from Supabase, and clears it on logout. */
export function useTransactionsBootstrap() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectCurrentUser)?.id;

  useEffect(() => {
    if (!userId) {
      dispatch(resetRealTransactions());
      return;
    }

    let isMounted = true;
    listMyActivity().then((transactions) => {
      if (isMounted) dispatch(setRealTransactions(transactions));
    });
    return () => {
      isMounted = false;
    };
  }, [userId, dispatch]);
}
