import { useEffect } from 'react';

import { selectCurrentUser } from '@/redux/feature/authSlice';
import { resetPockets, setPockets } from '@/redux/feature/pocketsSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { listPockets } from '@/services/pocket-service';

/** Loads the signed-in user's pockets from Supabase, and clears them on logout. */
export function usePocketsBootstrap() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectCurrentUser)?.id;

  useEffect(() => {
    if (!userId) {
      dispatch(resetPockets());
      return;
    }

    let isMounted = true;
    listPockets(userId).then((pockets) => {
      if (isMounted) dispatch(setPockets(pockets));
    });
    return () => {
      isMounted = false;
    };
  }, [userId, dispatch]);
}
