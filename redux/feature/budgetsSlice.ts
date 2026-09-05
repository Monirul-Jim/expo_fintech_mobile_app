import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import type { Budget } from "@/types/budget";
import type { TransactionCategory } from "@/types/transaction";

type TBudgetsState = {
  budgets: Budget[];
};

const initialState: TBudgetsState = {
  budgets: [
    { category: "SHOPPING", limitCents: 30000 },
    { category: "FOOD", limitCents: 20000 },
    { category: "TRANSPORT", limitCents: 10000 },
    { category: "ENTERTAINMENT", limitCents: 8000 },
  ],
};

const budgetsSlice = createSlice({
  name: "budgets",
  initialState,
  reducers: {
    setBudgetLimit: (state, action: PayloadAction<{ category: TransactionCategory; limitCents: number }>) => {
      const budget = state.budgets.find((item) => item.category === action.payload.category);
      if (budget) {
        budget.limitCents = action.payload.limitCents;
      } else {
        state.budgets.push({ category: action.payload.category, limitCents: action.payload.limitCents });
      }
    },
  },
});

export const { setBudgetLimit } = budgetsSlice.actions;
export default budgetsSlice.reducer;

export const selectBudgets = (state: RootState) => state.budgets.budgets;
