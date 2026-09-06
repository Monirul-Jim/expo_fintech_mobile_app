import { useEffect } from 'react';

import { supabase } from '@/lib/supabase';
import { setBootstrapped, setSession } from '@/redux/feature/authSlice';
import { useAppDispatch } from '@/redux/hooks';
import { isKycCompleted, toAuthUser } from '@/services/auth-service';

/**
 * Subscribes to Supabase's auth state. `onAuthStateChange` fires immediately with the
 * restored session on mount, so this also covers the initial "is anyone logged in" check.
 */
export function useAuthBootstrap() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    let hasBootstrapped = false;

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      dispatch(
        setSession(
          session?.user
            ? { user: toAuthUser(session.user), isOnboarded: isKycCompleted(session.user) }
            : null,
        ),
      );
      if (!hasBootstrapped) {
        hasBootstrapped = true;
        dispatch(setBootstrapped());
      }
    });

    return () => data.subscription.unsubscribe();
  }, [dispatch]);
}
