import { getActiveLocale, translateActive } from '@/i18n';

export function formatDayLabel(iso: string): string {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (isSameDay(date, today)) return translateActive('common.today');
  if (isSameDay(date, yesterday)) return translateActive('common.yesterday');

  return date.toLocaleDateString(getActiveLocale(), {
    month: 'long',
    day: 'numeric',
    year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
  });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(getActiveLocale(), {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Groups a chronologically-sorted list of dated items into day buckets, preserving order. */
export function groupByDay<T extends { occurredAt: string }>(
  items: T[],
): { label: string; data: T[] }[] {
  const groups: { label: string; data: T[] }[] = [];

  for (const item of items) {
    const label = formatDayLabel(item.occurredAt);
    const lastGroup = groups[groups.length - 1];
    if (lastGroup?.label === label) {
      lastGroup.data.push(item);
    } else {
      groups.push({ label, data: [item] });
    }
  }

  return groups;
}
