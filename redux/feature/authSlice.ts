import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

export type TAuthUser = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  bankName?: string;
};

type TAuthState = {
  user: null | TAuthUser;
  /** New sign-ups must clear KYC before entering the app; returning logins skip it. */
  isOnboarded: boolean;
  /** True once the initial Supabase session check has resolved. */
  isBootstrapped: boolean;
};

const initialState: TAuthState = {
  user: null,
  isOnboarded: false,
  isBootstrapped: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<{ user: TAuthUser }>) => {
      state.user = action.payload.user;
    },
    updateUser: (state, action: PayloadAction<Partial<TAuthUser>>) => {
      if (state.user) {
        Object.assign(state.user, action.payload);
      }
    },
    completeOnboarding: (state) => {
      state.isOnboarded = true;
    },
    /** Driven by the Supabase auth-state listener — the single source of truth for session state. */
    setSession: (
      state,
      action: PayloadAction<{ user: TAuthUser; isOnboarded: boolean } | null>,
    ) => {
      state.user = action.payload?.user ?? null;
      state.isOnboarded = action.payload?.isOnboarded ?? false;
    },
    setBootstrapped: (state) => {
      state.isBootstrapped = true;
    },
    logout: (state) => {
      state.user = null;
      state.isOnboarded = false;
    },
  },
});

export const { setUser, updateUser, completeOnboarding, setSession, setBootstrapped, logout } =
  authSlice.actions;
export default authSlice.reducer;

export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectIsOnboarded = (state: RootState) => state.auth.isOnboarded;
export const selectIsAuthBootstrapped = (state: RootState) => state.auth.isBootstrapped;
