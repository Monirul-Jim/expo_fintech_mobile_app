import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import type { BankAccount } from "@/types/bank-account";

type TBankAccountsState = {
  accounts: BankAccount[];
  isLoaded: boolean;
};

const initialState: TBankAccountsState = {
  accounts: [],
  isLoaded: false,
};

const bankAccountsSlice = createSlice({
  name: "bankAccounts",
  initialState,
  reducers: {
    setAccounts: (state, action: PayloadAction<BankAccount[]>) => {
      state.accounts = action.payload;
      state.isLoaded = true;
    },
    linkAccount: (state, action: PayloadAction<BankAccount>) => {
      state.accounts.push(action.payload);
    },
    resetBankAccounts: (state) => {
      state.accounts = [];
      state.isLoaded = false;
    },
  },
});

export const { setAccounts, linkAccount, resetBankAccounts } = bankAccountsSlice.actions;
export default bankAccountsSlice.reducer;

export const selectBankAccounts = (state: RootState) => state.bankAccounts.accounts;
