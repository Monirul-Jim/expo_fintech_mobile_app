import { useEffect } from 'react';

import { hydratePreferences } from '@/redux/feature/preferencesSlice';
import { useAppDispatch } from '@/redux/hooks';
import { getDisplayCurrency } from '@/services/preferences-storage';

/** Loads the persisted display-currency preference once, on app start. */
export function usePreferencesBootstrap() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    let isMounted = true;
    getDisplayCurrency().then((currency) => {
      if (isMounted) dispatch(hydratePreferences({ currency }));
    });
    return () => {
      isMounted = false;
    };
  }, [dispatch]);
}
