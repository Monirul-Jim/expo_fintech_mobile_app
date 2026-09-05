import { Ionicons } from '@expo/vector-icons';

import { IconCircle } from '@/components/ui/icon-circle';
import type { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { TransactionCategory } from '@/types/transaction';

const CATEGORY_META: Record<
  TransactionCategory,
  { icon: keyof typeof Ionicons.glyphMap; background: ThemeColor }
> = {
  TRANSFER: { icon: 'swap-horizontal', background: 'primaryMuted' },
  SHOPPING: { icon: 'bag-outline', background: 'backgroundElement' },
  FOOD: { icon: 'fast-food-outline', background: 'warningMuted' },
  TRANSPORT: { icon: 'car-outline', background: 'backgroundElement' },
  ENTERTAINMENT: { icon: 'film-outline', background: 'backgroundElement' },
  INCOME: { icon: 'arrow-down-circle-outline', background: 'successMuted' },
  BILLS: { icon: 'receipt-outline', background: 'dangerMuted' },
  OTHER: { icon: 'ellipsis-horizontal', background: 'backgroundElement' },
};

export const CATEGORY_LABELS: Record<TransactionCategory, string> = {
  TRANSFER: 'Transfers',
  SHOPPING: 'Shopping',
  FOOD: 'Food & drink',
  TRANSPORT: 'Transport',
  ENTERTAINMENT: 'Entertainment',
  INCOME: 'Income',
  BILLS: 'Bills',
  OTHER: 'Other',
};

export function CategoryIcon({ category }: { category: TransactionCategory }) {
  const theme = useTheme();
  const meta = CATEGORY_META[category];

  return (
    <IconCircle backgroundColor={meta.background}>
      <Ionicons name={meta.icon} size={20} color={theme.text} />
    </IconCircle>
  );
}
