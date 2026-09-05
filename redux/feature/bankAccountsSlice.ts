import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import { mockBankAccounts } from "@/features/bank-accounts/mock/accounts";
import type { BankAccount } from "@/types/bank-account";

type TBankAccountsState = {
  accounts: BankAccount[];
};

const initialState: TBankAccountsState = {
  accounts: mockBankAccounts,
};

const bankAccountsSlice = createSlice({
  name: "bankAccounts",
  initialState,
  reducers: {
    linkAccount: (state, action: PayloadAction<BankAccount>) => {
      state.accounts.push(action.payload);
    },
  },
});

export const { linkAccount } = bankAccountsSlice.actions;
export default bankAccountsSlice.reducer;

export const selectBankAccounts = (state: RootState) => state.bankAccounts.accounts;
