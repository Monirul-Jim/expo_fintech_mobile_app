import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useColorScheme } from 'react-native';
import { Provider } from 'react-redux';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { KycScreen } from '@/features/auth/screens/kyc-screen';
import { LockScreen } from '@/features/auth/screens/lock-screen';
import { usePreferencesBootstrap } from '@/hooks/use-preferences-bootstrap';
import { useSecurityBootstrap } from '@/hooks/use-security-bootstrap';
import { selectCurrentUser, selectIsOnboarded } from '@/redux/feature/authSlice';
import { selectSecurity } from '@/redux/feature/securitySlice';
import { useAppSelector } from '@/redux/hooks';
import { store } from '@/redux/store';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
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
  const { biometricEnabled, isPreferenceLoaded, isAppUnlocked } = useAppSelector(selectSecurity);
  useSecurityBootstrap();
  usePreferencesBootstrap();

  const needsOnboarding = !!user && !isOnboarded;
  const isLocked = !!user && isOnboarded && isPreferenceLoaded && biometricEnabled && !isAppUnlocked;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      {needsOnboarding ? (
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
            <Stack.Screen name="personal-info" />
            <Stack.Screen name="help" />
            <Stack.Screen name="pay" />
            <Stack.Screen name="change-pin" />
            <Stack.Screen name="spending-limits" />
            <Stack.Screen name="report-card" />
            <Stack.Screen name="add-to-wallet" />
            <Stack.Screen name="pockets" />
            <Stack.Screen name="scheduled-transfers" />
            <Stack.Screen name="budgets" />
          </Stack.Protected>

          <Stack.Protected guard={!user}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
        </Stack>
      )}
    </ThemeProvider>
  );
}
