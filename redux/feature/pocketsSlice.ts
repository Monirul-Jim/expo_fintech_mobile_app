import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import type { Pocket } from "@/types/pocket";

type TPocketsState = {
  pockets: Pocket[];
  roundUpsEnabled: boolean;
  /** Pocket that spare change from round-ups is swept into. */
  roundUpPocketId: string;
};

const initialState: TPocketsState = {
  pockets: [
    { id: "pocket_travel", name: "Travel", icon: "airplane-outline", color: "primary", savedCents: 42500, targetCents: 200000 },
    { id: "pocket_emergency", name: "Emergency fund", icon: "medkit-outline", color: "danger", savedCents: 120000, targetCents: 500000 },
  ],
  roundUpsEnabled: false,
  roundUpPocketId: "pocket_travel",
};

const pocketsSlice = createSlice({
  name: "pockets",
  initialState,
  reducers: {
    addPocket: (state, action: PayloadAction<Pocket>) => {
      state.pockets.push(action.payload);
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
  },
});

export const { addPocket, contribute, setRoundUpsEnabled, setRoundUpPocket } = pocketsSlice.actions;
export default pocketsSlice.reducer;

export const selectPockets = (state: RootState) => state.pockets.pockets;
export const selectRoundUps = (state: RootState) => ({
  enabled: state.pockets.roundUpsEnabled,
  pocketId: state.pockets.roundUpPocketId,
});
export const selectPocketById = (id: string) => (state: RootState) =>
  state.pockets.pockets.find((pocket) => pocket.id === id);
