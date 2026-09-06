import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

type TWalletState = {
  balanceInCents: number;
  accountNumberLast4: string;
  accountNumber: string;
  isLoaded: boolean;
};

const initialState: TWalletState = {
  balanceInCents: 0,
  accountNumberLast4: "",
  accountNumber: "",
  isLoaded: false,
};

const walletSlice = createSlice({
  name: "wallet",
  initialState,
  reducers: {
    setWallet: (
      state,
      action: PayloadAction<{ balanceInCents: number; accountNumberLast4: string; accountNumber: string }>,
    ) => {
      state.balanceInCents = action.payload.balanceInCents;
      state.accountNumberLast4 = action.payload.accountNumberLast4;
      state.accountNumber = action.payload.accountNumber;
      state.isLoaded = true;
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
      state.isLoaded = false;
    },
  },
});

export const { setWallet, credit, debit, resetWallet } = walletSlice.actions;
export default walletSlice.reducer;

export const selectWallet = (state: RootState) => state.wallet;
