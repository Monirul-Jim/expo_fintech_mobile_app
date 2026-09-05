import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import { mockWallet } from "@/features/dashboard/mock/wallet";

type TWalletState = {
  balanceInCents: number;
  accountNumberLast4: string;
};

const initialState: TWalletState = {
  balanceInCents: mockWallet.balance.amountInCents,
  accountNumberLast4: mockWallet.accountNumberLast4,
};

const walletSlice = createSlice({
  name: "wallet",
  initialState,
  reducers: {
    credit: (state, action: PayloadAction<number>) => {
      state.balanceInCents += action.payload;
    },
    debit: (state, action: PayloadAction<number>) => {
      state.balanceInCents -= action.payload;
    },
  },
});

export const { credit, debit } = walletSlice.actions;
export default walletSlice.reducer;

export const selectWallet = (state: RootState) => state.wallet;
