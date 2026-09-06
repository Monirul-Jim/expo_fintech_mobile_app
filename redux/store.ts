import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./feature/authSlice";
import bankAccountsReducer from "./feature/bankAccountsSlice";
import budgetsReducer from "./feature/budgetsSlice";
import cardsReducer from "./feature/cardsSlice";
import notificationsReducer from "./feature/notificationsSlice";
import pocketsReducer from "./feature/pocketsSlice";
import preferencesReducer from "./feature/preferencesSlice";
import scheduledTransfersReducer from "./feature/scheduledTransfersSlice";
import securityReducer from "./feature/securitySlice";
import transactionsReducer from "./feature/transactionsSlice";
import walletReducer from "./feature/walletSlice";
import { baseApi } from "./api/baseApi";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    security: securityReducer,
    wallet: walletReducer,
    cards: cardsReducer,
    bankAccounts: bankAccountsReducer,
    notifications: notificationsReducer,
    preferences: preferencesReducer,
    pockets: pocketsReducer,
    scheduledTransfers: scheduledTransfersReducer,
    budgets: budgetsReducer,
    transactions: transactionsReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
