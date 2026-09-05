import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import type { CurrencyCode } from "@/types/money";

type TPreferencesState = {
  currency: CurrencyCode;
  pushNotificationsEnabled: boolean;
};

const initialState: TPreferencesState = {
  currency: "USD",
  pushNotificationsEnabled: true,
};

const preferencesSlice = createSlice({
  name: "preferences",
  initialState,
  reducers: {
    hydratePreferences: (state, action: PayloadAction<{ currency: CurrencyCode }>) => {
      state.currency = action.payload.currency;
    },
    setCurrency: (state, action: PayloadAction<CurrencyCode>) => {
      state.currency = action.payload;
    },
    setPushNotificationsEnabled: (state, action: PayloadAction<boolean>) => {
      state.pushNotificationsEnabled = action.payload;
    },
  },
});

export const { hydratePreferences, setCurrency, setPushNotificationsEnabled } =
  preferencesSlice.actions;
export default preferencesSlice.reducer;

export const selectPreferences = (state: RootState) => state.preferences;
