import { useEffect, useRef } from 'react';

import { supabase } from '@/lib/supabase';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { addNotification, selectNotifications } from '@/redux/feature/notificationsSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { presentLocalNotification } from '@/services/local-notification-service';
import type { AppNotification } from '@/types/notification';

type NotificationRow = {
  id: string;
  kind: AppNotification['kind'];
  title: string;
  body: string;
  read: boolean;
  occurred_at: string;
};

/** Live notification delivery — a notification created for you (e.g. by someone else's action) shows up instantly, no refresh. */
export function useNotificationsRealtime() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectCurrentUser)?.id;
  const notifications = useAppSelector(selectNotifications);

  // Tracks ids already in the store so this doesn't re-fire the OS banner
  // for a notification this same client just created optimistically.
  const knownIdsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    knownIdsRef.current = new Set(notifications.map((item) => item.id));
  }, [notifications]);

  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        (payload) => {
          const row = payload.new as NotificationRow;
          const isNew = !knownIdsRef.current.has(row.id);

          dispatch(
            addNotification({
              id: row.id,
              kind: row.kind,
              title: row.title,
              body: row.body,
              read: row.read,
              occurredAt: row.occurred_at,
            }),
          );

          if (isNew) {
            presentLocalNotification(row.title, row.body).catch(() => {});
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, dispatch]);
}
