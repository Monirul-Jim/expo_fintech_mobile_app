export type TransferFrequency = 'WEEKLY' | 'MONTHLY';

export type ScheduledTransfer = {
  id: string;
  recipientId: string;
  recipientName: string;
  amountCents: number;
  frequency: TransferFrequency;
  /** ISO-8601 timestamp of the next scheduled run. */
  nextRunAt: string;
  active: boolean;
};
