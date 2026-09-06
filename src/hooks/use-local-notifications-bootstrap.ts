import { useEffect } from 'react';

import { selectCurrentUser } from '@/redux/feature/authSlice';
import { useAppSelector } from '@/redux/hooks';
import {
  configureLocalNotifications,
  requestLocalNotificationPermission,
} from '@/services/local-notification-service';

configureLocalNotifications().catch(() => {});

/** Asks for OS notification permission once a user is signed in, so activity alerts can show as real banners. */
export function useLocalNotificationsBootstrap() {
  const userId = useAppSelector(selectCurrentUser)?.id;

  useEffect(() => {
    if (!userId) return;
    requestLocalNotificationPermission().catch(() => {});
  }, [userId]);
}
