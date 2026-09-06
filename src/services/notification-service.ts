import { supabase } from '@/lib/supabase';
import type { AppNotification, NotificationKind } from '@/types/notification';

type NotificationRow = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  read: boolean;
  occurred_at: string;
};

function toAppNotification(row: NotificationRow): AppNotification {
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    body: row.body,
    read: row.read,
    occurredAt: row.occurred_at,
  };
}

export async function listNotifications(userId: string): Promise<AppNotification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('id, kind, title, body, read, occurred_at')
    .eq('user_id', userId)
    .order('occurred_at', { ascending: false });
  if (error) throw error;

  return data.map(toAppNotification);
}

/** Fire-and-forget from anywhere in the app to record an activity notification. */
export async function createNotification(
  userId: string,
  input: { kind: NotificationKind; title: string; body: string },
): Promise<AppNotification> {
  const { data, error } = await supabase
    .from('notifications')
    .insert({ user_id: userId, kind: input.kind, title: input.title, body: input.body })
    .select('id, kind, title, body, read, occurred_at')
    .single();
  if (error) throw error;

  return toAppNotification(data);
}

export async function markNotificationRead(id: string) {
  const { error } = await supabase.from('notifications').update({ read: true }).eq('id', id);
  if (error) throw error;
}
