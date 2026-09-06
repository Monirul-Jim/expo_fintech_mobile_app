import { useEffect } from 'react';

import { selectCurrentUser } from '@/redux/feature/authSlice';
import { resetNotifications, setNotifications } from '@/redux/feature/notificationsSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { listNotifications } from '@/services/notification-service';

/** Loads the signed-in user's notification feed from Supabase, and clears it on logout. */
export function useNotificationsBootstrap() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectCurrentUser)?.id;

  useEffect(() => {
    if (!userId) {
      dispatch(resetNotifications());
      return;
    }

    let isMounted = true;
    listNotifications(userId).then((items) => {
      if (isMounted) dispatch(setNotifications(items));
    });
    return () => {
      isMounted = false;
    };
  }, [userId, dispatch]);
}
