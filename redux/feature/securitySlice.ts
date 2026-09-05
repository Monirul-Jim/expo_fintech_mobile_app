import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

type TSecurityState = {
  /** Loaded from SecureStore once at startup; a device preference, not session data. */
  biometricEnabled: boolean;
  isPreferenceLoaded: boolean;
  /** Resets to locked on every cold start and app-resume when biometrics are enabled. */
  isAppUnlocked: boolean;
};

const initialState: TSecurityState = {
  biometricEnabled: false,
  isPreferenceLoaded: false,
  isAppUnlocked: true,
};

const securitySlice = createSlice({
  name: "security",
  initialState,
  reducers: {
    hydrateBiometricPreference: (state, action: PayloadAction<boolean>) => {
      state.biometricEnabled = action.payload;
      state.isPreferenceLoaded = true;
      state.isAppUnlocked = !action.payload;
    },
    setBiometricEnabled: (state, action: PayloadAction<boolean>) => {
      state.biometricEnabled = action.payload;
    },
    lockApp: (state) => {
      if (state.biometricEnabled) {
        state.isAppUnlocked = false;
      }
    },
    unlockApp: (state) => {
      state.isAppUnlocked = true;
    },
  },
});

export const { hydrateBiometricPreference, setBiometricEnabled, lockApp, unlockApp } =
  securitySlice.actions;
export default securitySlice.reducer;

export const selectSecurity = (state: RootState) => state.security;
