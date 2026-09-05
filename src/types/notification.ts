export type NotificationKind = 'transaction' | 'security' | 'promo';

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  occurredAt: string;
  read: boolean;
};
