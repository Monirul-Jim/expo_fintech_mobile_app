import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { FrozenCardNotice } from '@/components/ui/frozen-card-notice';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Radius, Spacing } from '@/constants/theme';
import { AmountKeypad } from '@/features/send-money/components/amount-keypad';
import { buildPaymentQrValue, parsePaymentQrValue } from '@/features/pay/utils/payment-qr';
import { useNotify } from '@/hooks/use-notify';
import { useTheme } from '@/hooks/use-theme';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { addRealTransaction } from '@/redux/feature/transactionsSlice';
import { debit, selectWallet } from '@/redux/feature/walletSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { payMerchant } from '@/services/purchase-service';
import { formatMoney, money } from '@/types/money';
import type { Recipient } from '@/types/user';
import { useTranslation } from '@/hooks/use-translation';

type Tab = 'myCode' | 'scan';
const MAX_DIGITS = 8;

// How long the "recipient found" confirmation shows before moving on to the
// amount screen — long enough to read, short enough to still feel instant.
const FOUND_DISPLAY_MS = 1200;

// A local, module-scoped counter for optimistic transaction ids — avoids
// calling Date.now()/crypto.randomUUID() (flagged as impure) from a component.
let localTransactionSequence = 0;
function nextLocalTransactionId() {
  localTransactionSequence += 1;
  return `local_${localTransactionSequence}`;
}

export function PayScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const wallet = useAppSelector(selectWallet);
  const [tab, setTab] = useState<Tab>('myCode');

  const qrValue = buildPaymentQrValue({
    id: user?.id ?? 'user_local',
    fullName: user?.fullName ?? 'NexaPay Member',
  });

  const handleFound = (recipient: Recipient) => {
    router.replace({
      pathname: '/send-money/amount',
      params: { recipientId: recipient.id, recipientName: recipient.fullName },
    });
  };

  return (
    <ScreenContainer scrollable={false}>
      <Animated.View entering={FadeInDown.duration(400).delay(0)} style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
        </Pressable>
        <ThemedText type="subtitle">{t('pay.title')}</ThemedText>
        <View style={{ width: 24 }} />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)} style={[styles.segmentRow, { backgroundColor: theme.backgroundElement }]}>
        <SegmentButton label={t('pay.myCode')} active={tab === 'myCode'} onPress={() => setTab('myCode')} />
        <SegmentButton label={t('pay.scan')} active={tab === 'scan'} onPress={() => setTab('scan')} />
      </Animated.View>

      {tab === 'myCode' ? (
        <View style={styles.myCodeContainer}>
          <View style={[styles.qrWrapper, { borderColor: theme.border }]}>
            <QRCode value={qrValue} size={220} color={theme.text} backgroundColor={theme.surface} />
          </View>
          <ThemedText type="smallBold">{user?.fullName ?? 'NexaPay Member'}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
            {t('pay.shareHint')}
          </ThemedText>
          <Button
            label={t('pay.shareCode')}
            variant="secondary"
            onPress={() => Share.share({ message: qrValue })}
          />
        </View>
      ) : wallet.isFrozen ? (
        <FrozenCardNotice isReportedLost={wallet.isReportedLost} />
      ) : (
        <ScanTab onFound={handleFound} onDone={() => router.back()} />
      )}
    </ScreenContainer>
  );
}

function SegmentButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[styles.segmentButton, active && { backgroundColor: theme.surface }]}>
      <ThemedText type={active ? 'smallBold' : 'small'} themeColor={active ? 'text' : 'textSecondary'}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

type ScanStage = 'scanning' | 'found' | 'merchant';

function ScanTab({ onFound, onDone }: { onFound: (recipient: Recipient) => void; onDone: () => void }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [stage, setStage] = useState<ScanStage>('scanning');
  const [foundRecipient, setFoundRecipient] = useState<Recipient | null>(null);

  useEffect(() => {
    if (stage !== 'found' || !foundRecipient) return;
    const timeout = setTimeout(() => onFound(foundRecipient), FOUND_DISPLAY_MS);
    return () => clearTimeout(timeout);
  }, [stage, foundRecipient, onFound]);

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (stage !== 'scanning') return;
    const recipient = parsePaymentQrValue(data);
    if (!recipient) {
      // Any real-world QR that isn't one of our own payment codes still
      // works — it's treated as a generic merchant checkout, same as a
      // real wallet app scanning an arbitrary store QR.
      setStage('merchant');
      return;
    }
    setFoundRecipient(recipient);
    setStage('found');
  };

  if (Platform.OS === 'web') {
    return (
      <View style={styles.centeredMessage}>
        <Ionicons name="camera-outline" size={40} color={theme.textSecondary} />
        <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          {t('pay.webScan')}
        </ThemedText>
      </View>
    );
  }

  if (!permission) return null;

  if (!permission.granted) {
    return (
      <View style={styles.centeredMessage}>
        <Ionicons name="camera-outline" size={40} color={theme.textSecondary} />
        <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          {t('pay.cameraNeeded')}
        </ThemedText>
        <Button label={t('kyc.grant')} onPress={requestPermission} fullWidth={false} />
      </View>
    );
  }

  if (stage === 'merchant') {
    return <MerchantPayFlow onCancel={() => setStage('scanning')} onDone={onDone} />;
  }

  return (
    <View style={styles.cameraWrapper}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={stage === 'scanning' ? handleBarcodeScanned : undefined}
      />

      {stage === 'scanning' ? (
        <View pointerEvents="none" style={styles.scanFrame}>
          <ScanLine />
        </View>
      ) : null}

      {stage === 'found' && foundRecipient ? (
        <View style={styles.overlay}>
          <Animated.View entering={ZoomIn.duration(350)} style={[styles.foundCard, { backgroundColor: theme.surface }]}>
            <View style={styles.foundAvatarWrap}>
              <Avatar name={foundRecipient.fullName} size={56} />
              <Animated.View entering={FadeIn.delay(150)} style={styles.foundCheck}>
                <IconCircle size={22} backgroundColor="successMuted">
                  <Ionicons name="checkmark" size={14} color={theme.success} />
                </IconCircle>
              </Animated.View>
            </View>
            <ThemedText type="smallBold" style={{ textAlign: 'center' }}>
              {foundRecipient.fullName}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
              {t('pay.found')}
            </ThemedText>
          </Animated.View>
        </View>
      ) : null}
    </View>
  );
}

/** A laser-style line sweeping the scan frame, so the camera reads as actively scanning. */
function ScanLine() {
  const offset = useSharedValue(0);

  useEffect(() => {
    offset.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [offset]);

  const animatedStyle = useAnimatedStyle(() => ({
    top: `${offset.value * 92}%`,
  }));

  return <Animated.View pointerEvents="none" style={[styles.scanLine, animatedStyle]} />;
}

type MerchantStage = 'details' | 'processing' | 'success' | 'declined';

/** Demo "pay a merchant" checkout — for any scanned QR that isn't another NexaPay user's code. */
function MerchantPayFlow({ onCancel, onDone }: { onCancel: () => void; onDone: () => void }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const notify = useNotify();
  const [merchantName, setMerchantName] = useState('Shopping');
  const [digits, setDigits] = useState('0');
  const [stage, setStage] = useState<MerchantStage>('details');
  const [declineReason, setDeclineReason] = useState<string | null>(null);

  const amountInCents = Math.round(parseFloat(digits || '0') * 100);
  const canPay = amountInCents > 0 && merchantName.trim().length > 0;

  const handleKeyPress = (key: string) => {
    if (key === 'del') {
      setDigits((current) => (current.length > 1 ? current.slice(0, -1) : '0'));
      return;
    }
    if (key === '.' && digits.includes('.')) return;
    setDigits((current) => {
      const next = current === '0' && key !== '.' ? key : current + key;
      return next.replace('.', '').length > MAX_DIGITS ? current : next;
    });
  };

  const handlePay = async () => {
    setStage('processing');
    const name = merchantName.trim();

    try {
      const result = await payMerchant(name, amountInCents);

      if (!result.success) {
        setDeclineReason(result.message);
        dispatch(
          addRealTransaction({
            id: nextLocalTransactionId(),
            title: t('pay.declinedAt', { name }),
            subtitle: result.message,
            amount: money(-amountInCents),
            direction: 'DEBIT',
            status: 'FAILED',
            category: 'SHOPPING',
            occurredAt: new Date().toISOString(),
          }),
        );
        notify({ kind: 'security', title: t('pay.declined'), body: `${name}: ${result.message}` });
        setStage('declined');
        return;
      }

      dispatch(debit(amountInCents));
      dispatch(
        addRealTransaction({
          id: nextLocalTransactionId(),
          title: t('pay.paidAt', { name }),
          amount: money(-amountInCents),
          direction: 'DEBIT',
          status: 'COMPLETED',
          category: 'SHOPPING',
          occurredAt: new Date().toISOString(),
        }),
      );
      notify({
        kind: 'transaction',
        title: t('pay.success'),
        body: t('pay.successBody', { amount: formatMoney(money(amountInCents)), name }),
      });
      setStage('success');
    } catch (error) {
      const reason = error instanceof Error ? error.message : t('pay.declinedGeneric');
      setDeclineReason(reason);
      notify({ kind: 'security', title: t('pay.declined'), body: `${name}: ${reason}` });
      setStage('declined');
    }
  };

  if (stage === 'processing') {
    return (
      <View style={styles.merchantCenter}>
        <IconCircle size={64} backgroundColor="primaryMuted">
          <Ionicons name="card-outline" size={28} color={theme.primary} />
        </IconCircle>
        <ThemedText type="subtitle">{t('pay.processing')}</ThemedText>
      </View>
    );
  }

  if (stage === 'success') {
    return (
      <View style={styles.merchantCenter}>
        <Animated.View entering={ZoomIn.duration(350)} style={{ alignItems: 'center', gap: Spacing.three }}>
          <IconCircle size={72} backgroundColor="successMuted">
            <Ionicons name="checkmark" size={36} color={theme.success} />
          </IconCircle>
          <ThemedText type="subtitle">{t('pay.success')}</ThemedText>
          <ThemedText type="default" themeColor="textSecondary" style={{ textAlign: 'center' }}>
            {t('pay.successBody', { amount: formatMoney(money(amountInCents)), name: merchantName.trim() })}
          </ThemedText>
        </Animated.View>
        <Button label={t('common.done')} onPress={onDone} />
      </View>
    );
  }

  if (stage === 'declined') {
    return (
      <View style={styles.merchantCenter}>
        <Animated.View entering={FadeIn.duration(250)} style={{ alignItems: 'center', gap: Spacing.three }}>
          <IconCircle size={72} backgroundColor="dangerMuted">
            <Ionicons name="close" size={36} color={theme.danger} />
          </IconCircle>
          <ThemedText type="subtitle">{t('pay.declined')}</ThemedText>
          <ThemedText type="default" themeColor="textSecondary" style={{ textAlign: 'center' }}>
            {declineReason}
          </ThemedText>
        </Animated.View>
        <Button label={t('kyc.tryAgain')} variant="secondary" onPress={() => setStage('details')} />
        <Button label={t('common.cancel')} variant="ghost" onPress={onCancel} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, gap: Spacing.three }}>
      <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
        {t('pay.scanned')}
      </ThemedText>

      <TextField
        label={t('pay.for')}
        placeholder={t('pay.forPlaceholder')}
        value={merchantName}
        onChangeText={setMerchantName}
      />

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ThemedText type="title" style={{ fontSize: 48, lineHeight: 54 }}>
          ${digits}
        </ThemedText>
      </View>

      <AmountKeypad onKeyPress={handleKeyPress} />

      <Button label={t('pay.title')} onPress={handlePay} disabled={!canPay} />
      <Button label={t('common.cancel')} variant="ghost" onPress={onCancel} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  segmentRow: {
    flexDirection: 'row',
    borderRadius: Radius.medium,
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderRadius: Radius.small,
  },
  myCodeContainer: {
    alignItems: 'center',
    gap: Spacing.three,
    paddingTop: Spacing.four,
  },
  qrWrapper: {
    padding: Spacing.three,
    borderRadius: Radius.large,
    borderWidth: 1,
  },
  cameraWrapper: {
    flex: 1,
    borderRadius: Radius.large,
    overflow: 'hidden',
  },
  scanFrame: {
    position: 'absolute',
    top: '30%',
    left: '20%',
    right: '20%',
    bottom: '30%',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    borderRadius: Radius.medium,
    overflow: 'hidden',
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    end: 0,
    height: 2,
    backgroundColor: '#3DDC97',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    end: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  foundCard: {
    width: '100%',
    maxWidth: 280,
    borderRadius: Radius.large,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
  },
  foundAvatarWrap: {
    width: 56,
    height: 56,
  },
  foundCheck: {
    position: 'absolute',
    end: -4,
    bottom: -4,
  },
  centeredMessage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
  },
  merchantCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
});
