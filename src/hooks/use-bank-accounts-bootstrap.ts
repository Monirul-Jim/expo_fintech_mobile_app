import { useEffect } from 'react';

import { selectCurrentUser } from '@/redux/feature/authSlice';
import { resetBankAccounts, setAccounts } from '@/redux/feature/bankAccountsSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { listBankAccounts } from '@/services/bank-account-service';

/** Loads the signed-in user's linked bank accounts from Supabase, and clears them on logout. */
export function useBankAccountsBootstrap() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectCurrentUser)?.id;

  useEffect(() => {
    if (!userId) {
      dispatch(resetBankAccounts());
      return;
    }

    let isMounted = true;
    listBankAccounts(userId).then((accounts) => {
      if (isMounted) dispatch(setAccounts(accounts));
    });
    return () => {
      isMounted = false;
    };
  }, [userId, dispatch]);
}
