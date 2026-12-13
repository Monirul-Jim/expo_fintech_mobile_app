import * as FileSystem from 'expo-file-system/legacy';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectAllTransactions } from '@/redux/feature/transactionsSlice';
import { useAppSelector } from '@/redux/hooks';
import { formatSignedMoney } from '@/types/money';
import type { Transaction } from '@/types/transaction';
import { formatDayLabel } from '@/utils/date';
import type { TranslationKey } from '@/i18n';
import { useTranslation } from '@/hooks/use-translation';

type Range = '30' | '90' | 'all';

const RANGE_LABEL_KEYS: Record<Range, TranslationKey> = {
  '30': 'statement.last30',
  '90': 'statement.last90',
  all: 'statement.allTime',
};

function generateCsv(transactions: Transaction[]): string {
  const header = 'Date,Description,Category,Direction,Amount,Status\n';
  const rows = transactions
    .map((t) => {
      const date = new Date(t.occurredAt).toLocaleDateString();
      const amount = (Math.abs(t.amount.amountInCents) / 100).toFixed(2);
      return `${date},"${t.title}",${t.category},${t.direction},${amount},${t.status}`;
    })
    .join('\n');
  return header + rows;
}

export function StatementScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const allTransactions = useAppSelector(selectAllTransactions);
  const [range, setRange] = useState<Range>('30');
  const [isExporting, setIsExporting] = useState(false);
  const [exportedPath, setExportedPath] = useState<string | null>(null);

  const filteredTransactions = useMemo(() => {
    if (range === 'all') return allTransactions;
    const days = range === '30' ? 30 : 90;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return allTransactions.filter((t) => new Date(t.occurredAt).getTime() >= cutoff);
  }, [allTransactions, range]);

  const previewTransactions = filteredTransactions.slice(0, 5);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const csv = generateCsv(filteredTransactions);
      const path = (FileSystem.documentDirectory ?? '') + 'nexapay-statement.csv';
      await FileSystem.writeAsStringAsync(path, csv, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      setExportedPath(path);
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (!exportedPath) return;
    await Sharing.shareAsync(exportedPath, {
      mimeType: 'text/csv',
      dialogTitle: t('statement.shareDialog'),
    });
  };

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)}>
        <ThemedText type="subtitle">{t('statement.title')}</ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(120)}>
      <View style={{ flexDirection: 'row', gap: Spacing.two }}>
        {(Object.keys(RANGE_LABEL_KEYS) as Range[]).map((key) => {
          const active = range === key;
          return (
            <Pressable
              key={key}
              onPress={() => { setRange(key); setExportedPath(null); }}
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: Spacing.two,
                borderRadius: Radius.medium,
                backgroundColor: active ? theme.primary : theme.backgroundElement,
              }}>
              <ThemedText
                type="small"
                style={{ color: active ? theme.onPrimary : theme.text, textAlign: 'center', fontSize: 11 }}>
                {t(RANGE_LABEL_KEYS[key])}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(200)}>
        <ThemedText type="small" themeColor="textSecondary">
          {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''} in period
        </ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(260)}>
      {previewTransactions.length > 0 ? (
        <Surface padded={false} style={{ paddingHorizontal: Spacing.three }}>
          {previewTransactions.map((t, index) => (
            <View key={t.id}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingVertical: Spacing.two + 2,
                }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <ThemedText type="small" numberOfLines={1}>
                    {t.title}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {formatDayLabel(t.occurredAt)}
                  </ThemedText>
                </View>
                <ThemedText
                  type="smallBold"
                  style={{
                    color: t.direction === 'CREDIT' ? theme.success : theme.text,
                  }}>
                  {formatSignedMoney(t.amount)}
                </ThemedText>
              </View>
              {index < previewTransactions.length - 1 ? <Divider /> : null}
            </View>
          ))}
          {filteredTransactions.length > 5 ? (
            <ThemedText
              type="small"
              themeColor="textSecondary"
              style={{ textAlign: 'center', paddingVertical: Spacing.two }}>
              +{filteredTransactions.length - 5} more in export
            </ThemedText>
          ) : null}
        </Surface>
      ) : (
        <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          {t('statement.none')}
        </ThemedText>
      )}
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(340)}>
        <Button
          label={exportedPath ? t('statement.reExport') : t('statement.export')}
          onPress={handleExport}
          loading={isExporting}
          disabled={isExporting || filteredTransactions.length === 0}
        />
        {exportedPath ? (
          <Button label={t('statement.share')} variant="secondary" onPress={handleShare} />
        ) : null}
      </Animated.View>
    </ScreenContainer>
  );
}
