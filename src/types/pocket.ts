export type Pocket = {
  id: string;
  name: string;
  icon: string;
  color: 'primary' | 'success' | 'warning' | 'danger';
  savedCents: number;
  targetCents?: number;
};
