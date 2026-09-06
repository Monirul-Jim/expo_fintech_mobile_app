import { useEffect } from 'react';

import { selectCurrentUser } from '@/redux/feature/authSlice';
import { resetScheduledTransfers, setScheduledTransfers } from '@/redux/feature/scheduledTransfersSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { listScheduledTransfers } from '@/services/scheduled-transfer-service';

/** Loads the signed-in user's scheduled transfers from Supabase, and clears them on logout. */
export function useScheduledTransfersBootstrap() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectCurrentUser)?.id;

  useEffect(() => {
    if (!userId) {
      dispatch(resetScheduledTransfers());
      return;
    }

    let isMounted = true;
    listScheduledTransfers(userId).then((transfers) => {
      if (isMounted) dispatch(setScheduledTransfers(transfers));
    });
    return () => {
      isMounted = false;
    };
  }, [userId, dispatch]);
}
