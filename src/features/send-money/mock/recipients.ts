import type { Recipient } from '@/types/user';

export const mockRecipients: Recipient[] = [
  { id: 'rcp_001', fullName: 'Sarah Chen', handle: '@sarahchen' },
  { id: 'rcp_002', fullName: 'David Okafor', handle: '@davido' },
  { id: 'rcp_003', fullName: 'Priya Sharma', handle: '@priyas' },
  { id: 'rcp_004', fullName: 'Liam Turner', handle: '@liamt' },
  { id: 'rcp_005', fullName: 'Mei Lin', handle: '@meilin' },
];

export function getRecipientById(id: string): Recipient | undefined {
  return mockRecipients.find((recipient) => recipient.id === id);
}
