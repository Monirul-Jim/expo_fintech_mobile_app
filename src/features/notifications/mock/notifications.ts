import type { AppNotification } from '@/types/notification';

function hoursAgo(hours: number): string {
  const date = new Date();
  date.setHours(date.getHours() - hours);
  return date.toISOString();
}

export const mockNotifications: AppNotification[] = [
  {
    id: 'ntf_001',
    kind: 'transaction',
    title: 'Money received',
    body: 'You received $3,200.00 from Nexa Labs Inc.',
    occurredAt: hoursAgo(2),
    read: false,
  },
  {
    id: 'ntf_002',
    kind: 'security',
    title: 'New sign-in',
    body: 'Your account was accessed from a new device.',
    occurredAt: hoursAgo(5),
    read: false,
  },
  {
    id: 'ntf_003',
    kind: 'transaction',
    title: 'Payment declined',
    body: 'Your card payment to Best Buy was declined.',
    occurredAt: hoursAgo(30),
    read: true,
  },
  {
    id: 'ntf_004',
    kind: 'promo',
    title: 'Refer a friend',
    body: 'Invite friends to NexaPay and earn $10 in rewards.',
    occurredAt: hoursAgo(72),
    read: true,
  },
];
