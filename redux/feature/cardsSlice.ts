import { createSelector, createSlice, type PayloadAction } from "@reduxjs/toolkit";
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

// The mock card's own last4/holderName are just placeholder seed data — this
// app only has one real account per user, so the card shown here should
// always match the same account number and name shown on the Home screen.
export const selectPrimaryCard = createSelector(
  (state: RootState) => state.cards.cards[0],
  (state: RootState) => state.wallet.accountNumberLast4,
  (state: RootState) => state.auth.user?.fullName,
  (baseCard, accountNumberLast4, fullName): VirtualCard => ({
    ...baseCard,
    last4: accountNumberLast4 || baseCard.last4,
    holderName: fullName ?? baseCard.holderName,
  }),
);
