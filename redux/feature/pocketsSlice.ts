import { createSelector, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import type { Pocket } from "@/types/pocket";

type TPocketsState = {
  pockets: Pocket[];
  roundUpsEnabled: boolean;
  /** Pocket that spare change from round-ups is swept into. */
  roundUpPocketId: string;
};

const initialState: TPocketsState = {
  pockets: [],
  roundUpsEnabled: false,
  roundUpPocketId: "",
};

const pocketsSlice = createSlice({
  name: "pockets",
  initialState,
  reducers: {
    setPockets: (state, action: PayloadAction<Pocket[]>) => {
      state.pockets = action.payload;
      if (!state.roundUpPocketId && action.payload.length > 0) {
        state.roundUpPocketId = action.payload[0].id;
      }
    },
    addPocket: (state, action: PayloadAction<Pocket>) => {
      state.pockets.push(action.payload);
      if (!state.roundUpPocketId) {
        state.roundUpPocketId = action.payload.id;
      }
    },
    removePocket: (state, action: PayloadAction<string>) => {
      state.pockets = state.pockets.filter((pocket) => pocket.id !== action.payload);
      if (state.roundUpPocketId === action.payload) {
        state.roundUpPocketId = state.pockets[0]?.id ?? "";
      }
    },
    contribute: (state, action: PayloadAction<{ id: string; amountCents: number }>) => {
      const pocket = state.pockets.find((item) => item.id === action.payload.id);
      if (pocket) pocket.savedCents += action.payload.amountCents;
    },
    setRoundUpsEnabled: (state, action: PayloadAction<boolean>) => {
      state.roundUpsEnabled = action.payload;
    },
    setRoundUpPocket: (state, action: PayloadAction<string>) => {
      state.roundUpPocketId = action.payload;
    },
    resetPockets: (state) => {
      state.pockets = [];
      state.roundUpsEnabled = false;
      state.roundUpPocketId = "";
    },
  },
});

export const {
  setPockets,
  addPocket,
  removePocket,
  contribute,
  setRoundUpsEnabled,
  setRoundUpPocket,
  resetPockets,
} = pocketsSlice.actions;
export default pocketsSlice.reducer;

export const selectPockets = (state: RootState) => state.pockets.pockets;
export const selectRoundUps = createSelector(
  (state: RootState) => state.pockets.roundUpsEnabled,
  (state: RootState) => state.pockets.roundUpPocketId,
  (enabled, pocketId) => ({ enabled, pocketId }),
);
export const selectPocketById = (id: string) => (state: RootState) =>
  state.pockets.pockets.find((pocket) => pocket.id === id);
