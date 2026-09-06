import { createSelector, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import type { Transaction } from "@/types/transaction";

type TTransactionsState = {
  realTransactions: Transaction[];
};

const initialState: TTransactionsState = {
  realTransactions: [],
};

const transactionsSlice = createSlice({
  name: "transactions",
  initialState,
  reducers: {
    setRealTransactions: (state, action: PayloadAction<Transaction[]>) => {
      state.realTransactions = action.payload;
    },
    addRealTransaction: (state, action: PayloadAction<Transaction>) => {
      state.realTransactions.unshift(action.payload);
    },
    resetRealTransactions: (state) => {
      state.realTransactions = [];
    },
  },
});

export const { setRealTransactions, addRealTransaction, resetRealTransactions } = transactionsSlice.actions;
export default transactionsSlice.reducer;

export const selectRealTransactions = (state: RootState) => state.transactions.realTransactions;

// Kept as the single selector every screen reads from (dashboard, activity,
// insights) so there's one source of truth — no demo/mock data mixed in.
export const selectAllTransactions = createSelector(
  selectRealTransactions,
  (realTransactions): Transaction[] =>
    [...realTransactions].sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()),
);
