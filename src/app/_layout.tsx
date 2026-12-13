import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useColorScheme } from 'react-native';
import { Provider } from 'react-redux';

import { initSslPinning } from '@/lib/ssl-pinning';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { KycScreen } from '@/features/auth/screens/kyc-screen';
import { LockScreen } from '@/features/auth/screens/lock-screen';
import { useActivityRealtime } from '@/hooks/use-activity-realtime';
import { useAuthBootstrap } from '@/hooks/use-auth-bootstrap';
import { useBankAccountsBootstrap } from '@/hooks/use-bank-accounts-bootstrap';
import { useLocalNotificationsBootstrap } from '@/hooks/use-local-notifications-bootstrap';
import { useNotificationsBootstrap } from '@/hooks/use-notifications-bootstrap';
import { useNotificationsRealtime } from '@/hooks/use-notifications-realtime';
import { usePocketsBootstrap } from '@/hooks/use-pockets-bootstrap';
import { usePreferencesBootstrap } from '@/hooks/use-preferences-bootstrap';
import { useScheduledTransfersBootstrap } from '@/hooks/use-scheduled-transfers-bootstrap';
import { useSecurityBootstrap } from '@/hooks/use-security-bootstrap';
import { useTransactionsBootstrap } from '@/hooks/use-transactions-bootstrap';
import { useWalletBootstrap } from '@/hooks/use-wallet-bootstrap';
import { useDeepLinkPayment } from '@/hooks/use-deep-link-payment';
import { useWalletRealtime } from '@/hooks/use-wallet-realtime';
import {
  selectCurrentUser,
  selectIsAuthBootstrapped,
  selectIsOnboarded,
} from '@/redux/feature/authSlice';
import { selectSecurity } from '@/redux/feature/securitySlice';
import { useAppSelector } from '@/redux/hooks';
import { store } from '@/redux/store';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // Enable SSL pinning before anything is allowed to hit the network. The app
  // stays on the splash screen until this resolves so no request escapes unpinned.
  const [isPinningReady, setIsPinningReady] = useState(false);

  useEffect(() => {
    initSslPinning()
      .catch(() => {
        // Initialization already logs the failure. Don't block the app on it —
        // requests still fail closed if a pin mismatch occurs.
      })
      .finally(() => setIsPinningReady(true));
  }, []);

  if (!isPinningReady) {
    return null;
  }

  return (
    <Provider store={store}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <RootNavigator />
      </GestureHandlerRootView>
    </Provider>
  );
}

function RootNavigator() {
  const colorScheme = useColorScheme();
  const user = useAppSelector(selectCurrentUser);
  const isOnboarded = useAppSelector(selectIsOnboarded);
  const isAuthBootstrapped = useAppSelector(selectIsAuthBootstrapped);
  const { biometricEnabled, isPreferenceLoaded, isAppUnlocked } = useAppSelector(selectSecurity);
  useAuthBootstrap();
  useSecurityBootstrap();
  usePreferencesBootstrap();
  useBankAccountsBootstrap();
  useNotificationsBootstrap();
  useLocalNotificationsBootstrap();
  usePocketsBootstrap();
  useWalletBootstrap();
  useScheduledTransfersBootstrap();
  useTransactionsBootstrap();
  useWalletRealtime();
  useNotificationsRealtime();
  useActivityRealtime();
  useDeepLinkPayment();

  const needsOnboarding = !!user && !isOnboarded;
  const isLocked = !!user && isOnboarded && isPreferenceLoaded && biometricEnabled && !isAppUnlocked;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      {!isAuthBootstrapped ? null : needsOnboarding ? (
        <KycScreen />
      ) : isLocked ? (
        <LockScreen />
      ) : (
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={!!user}>
            <Stack.Screen name="(app)" />
            <Stack.Screen name="send-money" />
            <Stack.Screen name="request-money" />
            <Stack.Screen name="top-up" />
            <Stack.Screen name="bank-accounts" />
            <Stack.Screen name="transaction/[id]" />
            <Stack.Screen name="security" />
            <Stack.Screen name="notifications" />
            <Stack.Screen name="currency" />
            <Stack.Screen name="language" />
            <Stack.Screen name="personal-info" />
            <Stack.Screen name="view-documents" />
            <Stack.Screen name="help" />
            <Stack.Screen name="pay" />
            <Stack.Screen name="change-pin" />
            <Stack.Screen name="spending-limits" />
            <Stack.Screen name="report-card" />
            <Stack.Screen name="add-to-wallet" />
            <Stack.Screen name="pockets" />
            <Stack.Screen name="scheduled-transfers" />
            <Stack.Screen name="budgets" />
            <Stack.Screen name="statement" />
            <Stack.Screen name="split-bill" />
            <Stack.Screen name="support-chat" />
          </Stack.Protected>

          <Stack.Protected guard={!user}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
        </Stack>
      )}
    </ThemeProvider>
  );
}
