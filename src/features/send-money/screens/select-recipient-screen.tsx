import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Divider } from '@/components/ui/divider';
import { EmptyState } from '@/components/ui/empty-state';
import { FrozenCardNotice } from '@/components/ui/frozen-card-notice';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { selectWallet } from '@/redux/feature/walletSlice';
import { useAppSelector } from '@/redux/hooks';
import { findAccountsByNumber, type AccountLookupResult } from '@/services/account-directory-service';
import { listSavedRecipients, saveRecipient, unsaveRecipient } from '@/services/saved-recipient-service';
import { useTranslation } from '@/hooks/use-translation';

export function SelectRecipientScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const wallet = useAppSelector(selectWallet);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<AccountLookupResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedRecipients, setSavedRecipients] = useState<AccountLookupResult[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [isSavingId, setIsSavingId] = useState<string | null>(null);

  const trimmedQuery = query.trim();

  const refreshSaved = () => {
    listSavedRecipients()
      .then((accounts) => {
        setSavedRecipients(accounts);
        setSavedIds(new Set(accounts.map((account) => account.userId)));
      })
      .catch(() => {});
  };

  useEffect(() => {
    refreshSaved();
  }, []);

  useEffect(() => {
    if (!trimmedQuery) return;

    let isCancelled = false;
    const timeout = setTimeout(() => {
      if (isCancelled) return;
      setIsSearching(true);
      findAccountsByNumber(trimmedQuery)
        .then((accounts) => {
          if (!isCancelled) setResults(accounts);
        })
        .catch((searchError) => {
          if (!isCancelled) setError(searchError instanceof Error ? searchError.message : t('send.searchFailed'));
        })
        .finally(() => {
          if (!isCancelled) setIsSearching(false);
        });
    }, 300);

    return () => {
      isCancelled = true;
      clearTimeout(timeout);
    };
  }, [trimmedQuery]);

  const isBrowsingSaved = !trimmedQuery;
  const displayedResults = isBrowsingSaved ? savedRecipients : results;
  const displayedError = isBrowsingSaved ? null : error;

  const handleSelect = (account: AccountLookupResult) => {
    router.push({
      pathname: '/send-money/amount',
      params: {
        recipientId: account.userId,
        recipientName: account.fullName,
        accountNumber: account.accountNumber,
        bankName: account.bankName ?? '',
      },
    });
  };

  const toggleSaved = async (account: AccountLookupResult) => {
    if (!user || isSavingId) return;
    const alreadySaved = savedIds.has(account.userId);
    setIsSavingId(account.userId);
    try {
      if (alreadySaved) {
        await unsaveRecipient(user.id, account.userId);
      } else {
        await saveRecipient(user.id, account.userId);
      }
      refreshSaved();
    } catch {
      // Non-critical — the save/unsave just silently doesn't stick this time.
    } finally {
      setIsSavingId(null);
    }
  };

  if (wallet.isFrozen) {
    return (
      <ScreenContainer scrollable={false}>
        <FrozenCardNotice isReportedLost={wallet.isReportedLost} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable={false}>
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: Spacing.four, paddingBottom: Spacing.six }}
        data={displayedResults}
        keyExtractor={(item) => item.userId}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ gap: Spacing.four, paddingBottom: Spacing.three }}>
            <Animated.View entering={FadeInDown.duration(400).delay(0)}>
              <ThemedText type="subtitle">{t('send.title')}</ThemedText>
            </Animated.View>
            <Animated.View entering={FadeInDown.duration(400).delay(60)}>
            <TextField
              placeholder={t('send.recipientPlaceholder')}
              value={query}
              onChangeText={setQuery}
              keyboardType="number-pad"
              autoFocus
              leftAccessory={<Ionicons name="search-outline" size={18} color={theme.textSecondary} />}
              rightAccessory={isSearching ? <ActivityIndicator size="small" color={theme.textSecondary} /> : undefined}
              error={displayedError ?? undefined}
              helperText={displayedError ? undefined : t('send.recipientHelper')}
            />
            {isBrowsingSaved && savedRecipients.length > 0 ? (
              <ThemedText type="smallBold" themeColor="textSecondary">
                {t('send.saved')}
              </ThemedText>
            ) : null}
            </Animated.View>
          </View>
        }
        ListEmptyComponent={
          isBrowsingSaved ? (
            <EmptyState
              icon={<Ionicons name="bookmark-outline" size={32} color={theme.textSecondary} />}
              title={t('send.noSavedTitle')}
              description={t('send.noSavedDesc')}
            />
          ) : trimmedQuery && !isSearching && !displayedError ? (
            <EmptyState
              icon={<Ionicons name="person-remove-outline" size={32} color={theme.textSecondary} />}
              title={t('send.noAccountTitle')}
              description={t('send.noAccountDesc')}
            />
          ) : null
        }
        ItemSeparatorComponent={Divider}
        renderItem={({ item: account }) => {
          const isSaved = savedIds.has(account.userId);
          return (
            <ListRow
              leading={<Avatar name={account.fullName} />}
              title={account.fullName}
              subtitle={
                account.bankName
                  ? `•••• ${account.accountNumber.slice(-4)} · ${account.bankName}`
                  : `•••• ${account.accountNumber.slice(-4)}`
              }
              onPress={() => handleSelect(account)}
              trailing={
                <Pressable onPress={() => toggleSaved(account)} hitSlop={8} disabled={isSavingId === account.userId}>
                  <Ionicons
                    name={isSaved ? 'bookmark' : 'bookmark-outline'}
                    size={20}
                    color={isSaved ? theme.primary : theme.textSecondary}
                  />
                </Pressable>
              }
            />
          );
        }}
      />
    </ScreenContainer>
  );
}
