import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import { mockCards } from "@/features/cards/mock/cards";
import type { CardStatus, VirtualCard } from "@/types/card";

type TCardsState = {
  cards: VirtualCard[];
};

const initialState: TCardsState = {
  cards: mockCards,
};

const cardsSlice = createSlice({
  name: "cards",
  initialState,
  reducers: {
    setCardStatus: (state, action: PayloadAction<{ id: string; status: CardStatus }>) => {
      const card = state.cards.find((item) => item.id === action.payload.id);
      if (card) card.status = action.payload.status;
    },
    reportLostOrStolen: (state, action: PayloadAction<{ id: string }>) => {
      const card = state.cards.find((item) => item.id === action.payload.id);
      if (card) card.status = "FROZEN";
    },
  },
});

export const { setCardStatus, reportLostOrStolen } = cardsSlice.actions;
export default cardsSlice.reducer;

export const selectPrimaryCard = (state: RootState) => state.cards.cards[0];
