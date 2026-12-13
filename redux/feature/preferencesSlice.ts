import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import type { CurrencyCode } from "@/types/money";
import type { LanguageCode } from "@/i18n";

type TPreferencesState = {
  currency: CurrencyCode;
  language: LanguageCode;
  pushNotificationsEnabled: boolean;
};

const initialState: TPreferencesState = {
  currency: "USD",
  language: "en",
  pushNotificationsEnabled: true,
};

const preferencesSlice = createSlice({
  name: "preferences",
  initialState,
  reducers: {
    hydratePreferences: (
      state,
      action: PayloadAction<{ currency: CurrencyCode; language: LanguageCode }>,
    ) => {
      state.currency = action.payload.currency;
      state.language = action.payload.language;
    },
    setLanguage: (state, action: PayloadAction<LanguageCode>) => {
      state.language = action.payload;
    },
    setCurrency: (state, action: PayloadAction<CurrencyCode>) => {
      state.currency = action.payload;
    },
    setPushNotificationsEnabled: (state, action: PayloadAction<boolean>) => {
      state.pushNotificationsEnabled = action.payload;
    },
  },
});

export const { hydratePreferences, setCurrency, setLanguage, setPushNotificationsEnabled } =
  preferencesSlice.actions;
export default preferencesSlice.reducer;

export const selectPreferences = (state: RootState) => state.preferences;
