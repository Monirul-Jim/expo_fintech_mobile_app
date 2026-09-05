import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import type { ScheduledTransfer } from "@/types/scheduled-transfer";

type TScheduledTransfersState = {
  transfers: ScheduledTransfer[];
};

const initialState: TScheduledTransfersState = {
  transfers: [],
};

const scheduledTransfersSlice = createSlice({
  name: "scheduledTransfers",
  initialState,
  reducers: {
    addScheduledTransfer: (state, action: PayloadAction<ScheduledTransfer>) => {
      state.transfers.push(action.payload);
    },
    toggleScheduledTransferActive: (state, action: PayloadAction<{ id: string }>) => {
      const transfer = state.transfers.find((item) => item.id === action.payload.id);
      if (transfer) transfer.active = !transfer.active;
    },
    removeScheduledTransfer: (state, action: PayloadAction<{ id: string }>) => {
      state.transfers = state.transfers.filter((item) => item.id !== action.payload.id);
    },
  },
});

export const { addScheduledTransfer, toggleScheduledTransferActive, removeScheduledTransfer } =
  scheduledTransfersSlice.actions;
export default scheduledTransfersSlice.reducer;

export const selectScheduledTransfers = (state: RootState) => state.scheduledTransfers.transfers;
