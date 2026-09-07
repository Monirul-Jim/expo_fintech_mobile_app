import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

type TWalletState = {
  balanceInCents: number;
  accountNumberLast4: string;
  accountNumber: string;
  isFrozen: boolean;
  isReportedLost: boolean;
  isLoaded: boolean;
};

const initialState: TWalletState = {
  balanceInCents: 0,
  accountNumberLast4: "",
  accountNumber: "",
  isFrozen: false,
  isReportedLost: false,
  isLoaded: false,
};

type WalletPayload = {
  balanceInCents: number;
  accountNumberLast4: string;
  accountNumber: string;
  isFrozen: boolean;
  isReportedLost: boolean;
};

const walletSlice = createSlice({
  name: "wallet",
  initialState,
  reducers: {
    setWallet: (state, action: PayloadAction<WalletPayload>) => {
      state.balanceInCents = action.payload.balanceInCents;
      state.accountNumberLast4 = action.payload.accountNumberLast4;
      state.accountNumber = action.payload.accountNumber;
      state.isFrozen = action.payload.isFrozen;
      state.isReportedLost = action.payload.isReportedLost;
      state.isLoaded = true;
    },
    setCardFrozenState: (state, action: PayloadAction<{ isFrozen: boolean; isReportedLost: boolean }>) => {
      state.isFrozen = action.payload.isFrozen;
      state.isReportedLost = action.payload.isReportedLost;
    },
    credit: (state, action: PayloadAction<number>) => {
      state.balanceInCents += action.payload;
    },
    debit: (state, action: PayloadAction<number>) => {
      state.balanceInCents -= action.payload;
    },
    resetWallet: (state) => {
      state.balanceInCents = 0;
      state.accountNumberLast4 = "";
      state.accountNumber = "";
      state.isFrozen = false;
      state.isReportedLost = false;
      state.isLoaded = false;
    },
  },
});

export const { setWallet, setCardFrozenState, credit, debit, resetWallet } = walletSlice.actions;
export default walletSlice.reducer;

export const selectWallet = (state: RootState) => state.wallet;
