import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Radius, Spacing } from '@/constants/theme';
import { buildPaymentQrValue, parsePaymentQrValue } from '@/features/pay/utils/payment-qr';
import { useTheme } from '@/hooks/use-theme';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { useAppSelector } from '@/redux/hooks';

type Tab = 'myCode' | 'scan';

export function PayScreen() {
  const router = useRouter();
  const theme = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const [tab, setTab] = useState<Tab>('myCode');

  const qrValue = buildPaymentQrValue({
    id: user?.id ?? 'user_local',
    fullName: user?.fullName ?? 'NexaPay Member',
  });

  const handleScanned = (data: string) => {
    const recipient = parsePaymentQrValue(data);
    if (!recipient) return;
    router.replace({
      pathname: '/send-money/amount',
      params: { recipientId: recipient.id, recipientName: recipient.fullName },
    });
  };

  return (
    <ScreenContainer scrollable={false}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
        <ThemedText type="subtitle">Pay</ThemedText>
        <View style={{ width: 24 }} />
      </View>

      <View style={[styles.segmentRow, { backgroundColor: theme.backgroundElement }]}>
        <SegmentButton label="My code" active={tab === 'myCode'} onPress={() => setTab('myCode')} />
        <SegmentButton label="Scan to pay" active={tab === 'scan'} onPress={() => setTab('scan')} />
      </View>

      {tab === 'myCode' ? (
        <View style={styles.myCodeContainer}>
          <View style={[styles.qrWrapper, { borderColor: theme.border }]}>
            <QRCode value={qrValue} size={220} color={theme.text} backgroundColor={theme.surface} />
          </View>
          <ThemedText type="smallBold">{user?.fullName ?? 'NexaPay Member'}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
            Share this code so others can pay you instantly
          </ThemedText>
          <Button
            label="Share my code"
            variant="secondary"
            onPress={() => Share.share({ message: qrValue })}
          />
        </View>
      ) : (
        <ScanTab onScanned={handleScanned} />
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

function ScanTab({ onScanned }: { onScanned: (data: string) => void }) {
  const theme = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [hasScanned, setHasScanned] = useState(false);

  if (Platform.OS === 'web') {
    return (
      <View style={styles.centeredMessage}>
        <Ionicons name="camera-outline" size={40} color={theme.textSecondary} />
        <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          QR scanning works on the iOS/Android app — try it on a device.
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
          Camera access is needed to scan payment codes
        </ThemedText>
        <Button label="Grant camera access" onPress={requestPermission} fullWidth={false} />
      </View>
    );
  }

  return (
    <View style={styles.cameraWrapper}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={
          hasScanned
            ? undefined
            : ({ data }) => {
                setHasScanned(true);
                onScanned(data);
              }
        }
      />
      <View pointerEvents="none" style={styles.scanFrame} />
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
  },
  centeredMessage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
  },
});
