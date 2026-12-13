import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, SectionList, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Divider } from '@/components/ui/divider';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectAllTransactions } from '@/redux/feature/transactionsSlice';
import { useAppSelector } from '@/redux/hooks';
import type { Transaction, TransactionCategory } from '@/types/transaction';
import { groupByDay } from '@/utils/date';

import { TransactionRow } from '../components/transaction-row';
import { useTranslation } from '@/hooks/use-translation';
import type { TranslationKey } from '@/i18n';

const CATEGORY_FILTERS: Array<{ key: TransactionCategory | 'ALL'; labelKey: TranslationKey }> = [
  { key: 'ALL', labelKey: 'category.all' },
  { key: 'TRANSFER', labelKey: 'category.transfer' },
  { key: 'SHOPPING', labelKey: 'category.shopping' },
  { key: 'FOOD', labelKey: 'category.food' },
  { key: 'TRANSPORT', labelKey: 'category.transport' },
  { key: 'ENTERTAINMENT', labelKey: 'category.entertainment' },
  { key: 'INCOME', labelKey: 'category.income' },
  { key: 'BILLS', labelKey: 'category.bills' },
  { key: 'OTHER', labelKey: 'category.other' },
];

export function ActivityScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<TransactionCategory | 'ALL'>('ALL');
  const allTransactions = useAppSelector(selectAllTransactions);

  const filtered = useMemo(() => {
    let result = allTransactions;
    if (query.trim()) {
      const normalized = query.trim().toLowerCase();
      result = result.filter((t) => t.title.toLowerCase().includes(normalized));
    }
    if (categoryFilter !== 'ALL') {
      result = result.filter((t) => t.category === categoryFilter);
    }
    return result;
  }, [allTransactions, query, categoryFilter]);

  const groups = useMemo(
    () => groupByDay(filtered).map((group) => ({ title: group.label, data: group.data })),
    [filtered],
  );

  return (
    <ScreenContainer scrollable={false}>
      <SectionList
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: Spacing.four, paddingBottom: Spacing.six }}
        sections={groups}
        keyExtractor={(item: Transaction) => item.id}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <View style={{ gap: Spacing.three, paddingBottom: Spacing.three }}>
            <Animated.View entering={FadeInDown.duration(400).delay(0)}>
              <ThemedText type="subtitle">{t('activity.title')}</ThemedText>
            </Animated.View>
            <Animated.View entering={FadeInDown.duration(400).delay(60)}>
            <TextField
              placeholder={t('activity.search')}
              value={query}
              onChangeText={setQuery}
              leftAccessory={<Ionicons name="search-outline" size={18} color={theme.textSecondary} />}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: Spacing.two }}>
              {CATEGORY_FILTERS.map(({ key, labelKey }) => {
                const active = categoryFilter === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setCategoryFilter(key)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: Spacing.two,
                      borderRadius: Radius.pill,
                      backgroundColor: active ? theme.primary : theme.backgroundElement,
                    }}>
                    <ThemedText
                      type="small"
                      style={{ color: active ? theme.onPrimary : theme.text, fontSize: 12 }}>
                      {t(labelKey)}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </ScrollView>
            </Animated.View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Ionicons name="receipt-outline" size={32} color={theme.textSecondary} />}
            title={t('activity.noneTitle')}
            description={t('activity.noneDesc')}
          />
        }
        renderSectionHeader={({ section }) => (
          <ThemedText
            type="smallBold"
            themeColor="textSecondary"
            style={{ paddingBottom: Spacing.two, paddingTop: Spacing.three }}>
            {section.title}
          </ThemedText>
        )}
        renderItem={({ item: transaction }) => (
          <TransactionRow transaction={transaction} onPress={(item) => router.push(`/transaction/${item.id}`)} />
        )}
        ItemSeparatorComponent={Divider}
      />
    </ScreenContainer>
  );
}
