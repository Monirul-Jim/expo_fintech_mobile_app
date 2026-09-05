import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { hydrateBiometricPreference, lockApp } from '@/redux/feature/securitySlice';
import { useAppDispatch } from '@/redux/hooks';
import { getBiometricLockEnabled } from '@/services/biometric-preference';

/** Loads the persisted biometric-lock preference once, and re-locks the app on every resume. */
export function useSecurityBootstrap() {
  const dispatch = useAppDispatch();
  const appState = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    let isMounted = true;
    getBiometricLockEnabled().then((enabled) => {
      if (isMounted) dispatch(hydrateBiometricPreference(enabled));
    });
    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const resumedFromBackground =
        /inactive|background/.test(appState.current) && nextState === 'active';
      if (resumedFromBackground) dispatch(lockApp());
      appState.current = nextState;
    });
    return () => subscription.remove();
  }, [dispatch]);
}
