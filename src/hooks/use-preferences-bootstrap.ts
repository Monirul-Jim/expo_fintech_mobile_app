import { useEffect } from 'react';

import { applyLayoutDirection, setActiveLanguage } from '@/i18n';
import { hydratePreferences } from '@/redux/feature/preferencesSlice';
import { useAppDispatch } from '@/redux/hooks';
import { getDisplayCurrency, getLanguage } from '@/services/preferences-storage';

/** Loads the persisted display-currency and language preferences once, on app start. */
export function usePreferencesBootstrap() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    let isMounted = true;
    Promise.all([getDisplayCurrency(), getLanguage()]).then(([currency, language]) => {
      if (!isMounted) return;
      // Takes effect on the next launch if the direction differs; never reloads
      // here, so a direction that fails to apply can't cause a reload loop.
      setActiveLanguage(language);
      applyLayoutDirection(language);
      dispatch(hydratePreferences({ currency, language }));
    });
    return () => {
      isMounted = false;
    };
  }, [dispatch]);
}
