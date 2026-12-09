import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Divider } from '@/components/ui/divider';
import { EmptyState } from '@/components/ui/empty-state';
import { ListRow } from '@/components/ui/list-row';
import { Pill } from '@/components/ui/pill';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Radius, Spacing } from '@/constants/theme';
import { useNotify } from '@/hooks/use-notify';
import { useTheme } from '@/hooks/use-theme';
import { debit } from '@/redux/feature/walletSlice';
import { useAppDispatch } from '@/redux/hooks';
import { findAccountsByNumber, type AccountLookupResult } from '@/services/account-directory-service';
import {
  cancelMoneyRequest,
  listMyMoneyRequests,
  respondToMoneyRequest,
  type MoneyRequest,
} from '@/services/money-request-service';
import { scheduleReversalSweep } from '@/services/reversal-sweep-service';
import { listSavedRecipients } from '@/services/saved-recipient-service';
import { formatMoney, money } from '@/types/money';
import { formatDayLabel } from '@/utils/date';

type Tab = 'new' | 'requests';

export function SelectPayerScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [tab, setTab] = useState<Tab>('new');

  return (
    <ScreenContainer scrollable={false}>
      <Animated.View entering={FadeInDown.duration(400).delay(0)} style={{ paddingHorizontal: Spacing.four, paddingTop: Spacing.four, gap: Spacing.four }}>
        <ThemedText type="subtitle">Request money</ThemedText>
        <View style={{ flexDirection: 'row', borderRadius: Radius.medium, padding: 4, backgroundColor: theme.backgroundElement }}>
          <SegmentButton label="New request" active={tab === 'new'} onPress={() => setTab('new')} />
          <SegmentButton label="Requests" active={tab === 'requests'} onPress={() => setTab('requests')} />
        </View>
      </Animated.View>

      {tab === 'new' ? (
        <NewRequestTab onSelect={(payer) => router.push({
          pathname: '/request-money/amount',
          params: {
            payerId: payer.userId,
            payerName: payer.fullName,
            accountNumber: payer.accountNumber,
            bankName: payer.bankName ?? '',
          },
        })} />
      ) : (
        <RequestsTab />
      )}
    </ScreenContainer>
  );
}

function SegmentButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        alignItems: 'center',
        paddingVertical: Spacing.two,
        borderRadius: Radius.small,
        backgroundColor: active ? theme.surface : 'transparent',
      }}>
      <ThemedText type={active ? 'smallBold' : 'small'} themeColor={active ? 'text' : 'textSecondary'}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

function NewRequestTab({ onSelect }: { onSelect: (payer: AccountLookupResult) => void }) {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<AccountLookupResult[]>([]);
  const [saved, setSaved] = useState<AccountLookupResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmedQuery = query.trim();

  useEffect(() => {
    listSavedRecipients().then(setSaved).catch(() => {});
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
          if (!isCancelled) setError(searchError instanceof Error ? searchError.message : 'Search failed.');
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
  const displayedResults = isBrowsingSaved ? saved : results;

  return (
    <FlatList
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingHorizontal: Spacing.four, paddingBottom: Spacing.six }}
      data={displayedResults}
      keyExtractor={(item) => item.userId}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={{ paddingVertical: Spacing.three }}>
          <TextField
            placeholder="Enter their account number"
            value={query}
            onChangeText={setQuery}
            keyboardType="number-pad"
            leftAccessory={<Ionicons name="search-outline" size={18} color={theme.textSecondary} />}
            rightAccessory={isSearching ? <ActivityIndicator size="small" color={theme.textSecondary} /> : undefined}
            error={isBrowsingSaved ? undefined : (error ?? undefined)}
            helperText={isBrowsingSaved || error ? undefined : "Ask them for their NexaPay account number"}
          />
        </View>
      }
      ListEmptyComponent={
        isBrowsingSaved ? (
          <EmptyState
            icon={<Ionicons name="bookmark-outline" size={32} color={theme.textSecondary} />}
            title="No saved recipients yet"
            description="Save someone from Send Money to request from them quickly"
          />
        ) : trimmedQuery && !isSearching && !error ? (
          <EmptyState
            icon={<Ionicons name="person-remove-outline" size={32} color={theme.textSecondary} />}
            title="No account found"
            description="Double-check the account number and try again"
          />
        ) : null
      }
      ItemSeparatorComponent={Divider}
      renderItem={({ item: payer }) => (
        <ListRow
          leading={<Avatar name={payer.fullName} />}
          title={payer.fullName}
          subtitle={
            payer.bankName ? `•••• ${payer.accountNumber.slice(-4)} · ${payer.bankName}` : `•••• ${payer.accountNumber.slice(-4)}`
          }
          onPress={() => onSelect(payer)}
        />
      )}
    />
  );
}

function RequestsTab() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const notify = useNotify();
  const [requests, setRequests] = useState<MoneyRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const refresh = useCallback(() => {
    listMyMoneyRequests()
      .then(setRequests)
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleAccept = async (request: MoneyRequest) => {
    setBusyId(request.id);
    try {
      // Internally calls transfer_funds() as this payer — debits instantly,
      // same as Send Money.
      await respondToMoneyRequest(request.id, true);
      dispatch(debit(request.amountCents));
      // If the requester's account turns out to be frozen, this bounces the
      // payment back within seconds instead of waiting for the periodic cron.
      scheduleReversalSweep();
      notify({
        kind: 'transaction',
        title: 'Request accepted',
        body: `You sent ${formatMoney(money(request.amountCents))} to ${request.counterpartyName}`,
      });
      refresh();
    } catch (error) {
      notify({
        kind: 'security',
        title: 'Could not accept request',
        body: error instanceof Error ? error.message : 'Please try again.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDecline = async (request: MoneyRequest) => {
    setBusyId(request.id);
    try {
      await respondToMoneyRequest(request.id, false);
      // respond_to_money_request() already notifies the requester server-side
      // — this confirms the decline to the payer too.
      notify({
        kind: 'transaction',
        title: 'Request declined',
        body: `You declined the ${formatMoney(money(request.amountCents))} request from ${request.counterpartyName}`,
      });
      refresh();
    } catch {
      // Non-critical
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (request: MoneyRequest) => {
    setBusyId(request.id);
    try {
      await cancelMoneyRequest(request.id);
      // cancel_money_request() already notifies the payer server-side —
      // this confirms the cancellation to the requester too.
      notify({
        kind: 'transaction',
        title: 'Request cancelled',
        body: `You cancelled the ${formatMoney(money(request.amountCents))} request to ${request.counterpartyName}`,
      });
      refresh();
    } catch {
      // Non-critical
    } finally {
      setBusyId(null);
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }

  return (
    <FlatList
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingHorizontal: Spacing.four, paddingTop: Spacing.three, paddingBottom: Spacing.six }}
      data={requests}
      keyExtractor={(item) => item.id}
      ItemSeparatorComponent={Divider}
      ListEmptyComponent={
        <EmptyState
          icon={<Ionicons name="hand-left-outline" size={32} color={theme.textSecondary} />}
          title="No requests"
          description="Requests you make or receive will show up here"
        />
      }
      renderItem={({ item: request }) => (
        <View style={{ paddingVertical: Spacing.two + 2, gap: Spacing.two }}>
          <ListRow
            leading={<Avatar name={request.counterpartyName} />}
            title={
              request.direction === 'incoming'
                ? `${request.counterpartyName} requested from you`
                : `You requested from ${request.counterpartyName}`
            }
            subtitle={request.note ?? formatDayLabel(request.createdAt)}
            trailing={
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <ThemedText type="smallBold">{formatMoney(money(request.amountCents))}</ThemedText>
                <StatusPill status={request.status} />
              </View>
            }
          />

          {request.status === 'pending' && request.direction === 'incoming' ? (
            <View style={{ flexDirection: 'row', gap: Spacing.two }}>
              <View style={{ flex: 1 }}>
                <Pressable
                  onPress={() => handleDecline(request)}
                  disabled={busyId === request.id}
                  style={{
                    alignItems: 'center',
                    paddingVertical: Spacing.two,
                    borderRadius: Radius.small,
                    backgroundColor: theme.backgroundElement,
                  }}>
                  <ThemedText type="smallBold">Decline</ThemedText>
                </Pressable>
              </View>
              <View style={{ flex: 1 }}>
                <Pressable
                  onPress={() => handleAccept(request)}
                  disabled={busyId === request.id}
                  style={{
                    alignItems: 'center',
                    paddingVertical: Spacing.two,
                    borderRadius: Radius.small,
                    backgroundColor: theme.primary,
                  }}>
                  <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
                    {busyId === request.id ? 'Processing…' : 'Accept'}
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          ) : null}

          {request.status === 'pending' && request.direction === 'outgoing' ? (
            <Pressable
              onPress={() => handleCancel(request)}
              disabled={busyId === request.id}
              style={{
                alignItems: 'center',
                paddingVertical: Spacing.two,
                borderRadius: Radius.small,
                backgroundColor: theme.backgroundElement,
              }}>
              <ThemedText type="smallBold" themeColor="danger">
                Cancel request
              </ThemedText>
            </Pressable>
          ) : null}
        </View>
      )}
    />
  );
}

function StatusPill({ status }: { status: MoneyRequest['status'] }) {
  if (status === 'pending') return <Pill label="Pending" tone="warning" />;
  if (status === 'accepted') return <Pill label="Accepted" tone="success" />;
  if (status === 'declined') return <Pill label="Declined" tone="danger" />;
  return <Pill label="Cancelled" tone="neutral" />;
}
