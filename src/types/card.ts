export type CardNetwork = 'VISA' | 'MASTERCARD';

export type CardStatus = 'ACTIVE' | 'FROZEN';

export type VirtualCard = {
  id: string;
  network: CardNetwork;
  holderName: string;
  /** Only the last 4 digits are ever stored/displayed. */
  last4: string;
  /** MM/YY */
  expiry: string;
  status: CardStatus;
};
