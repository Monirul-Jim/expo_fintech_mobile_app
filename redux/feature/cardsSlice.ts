import { createSelector, createSlice } from "@reduxjs/toolkit";
import { RootState } from "../store";
import { mockCards } from "@/features/cards/mock/cards";
import type { VirtualCard } from "@/types/card";

type TCardsState = {
  cards: VirtualCard[];
};

const initialState: TCardsState = {
  cards: mockCards,
};

const cardsSlice = createSlice({
  name: "cards",
  initialState,
  reducers: {},
});

export default cardsSlice.reducer;

// The mock card's own last4/holderName/status are just placeholder seed data
// — this app only has one real account per user, so the card shown here
// always mirrors the same wallet (account number, name, and frozen state)
// shown on Home and enforced server-side by transfer_funds()/record_purchase().
export const selectPrimaryCard = createSelector(
  (state: RootState) => state.cards.cards[0],
  (state: RootState) => state.wallet.accountNumberLast4,
  (state: RootState) => state.wallet.isFrozen,
  (state: RootState) => state.auth.user?.fullName,
  (baseCard, accountNumberLast4, isFrozen, fullName): VirtualCard => ({
    ...baseCard,
    last4: accountNumberLast4 || baseCard.last4,
    holderName: fullName ?? baseCard.holderName,
    status: isFrozen ? 'FROZEN' : 'ACTIVE',
  }),
);
