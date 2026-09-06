import { useCallback } from 'react';

import { selectCurrentUser } from '@/redux/feature/authSlice';
import { addNotification } from '@/redux/feature/notificationsSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { presentLocalNotification } from '@/services/local-notification-service';
import { createNotification } from '@/services/notification-service';
import type { NotificationKind } from '@/types/notification';

/**
 * Records an activity notification in Supabase (shows up in the in-app list)
 * and fires a real OS notification banner for it. Use this any time a user
 * action should notify them — e.g. "You added Chase Bank to your account".
 */
export function useNotify() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectCurrentUser)?.id;

  return useCallback(
    async (input: { kind: NotificationKind; title: string; body: string }) => {
      if (!userId) return;

      try {
        const notification = await createNotification(userId, input);
        dispatch(addNotification(notification));
      } catch {
        // Non-critical — the OS banner below still fires even if the DB write fails.
      }

      presentLocalNotification(input.title, input.body).catch(() => {});
    },
    [userId, dispatch],
  );
}
