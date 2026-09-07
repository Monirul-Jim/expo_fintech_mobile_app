import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import type { AppNotification } from "@/types/notification";

type TNotificationsState = {
  items: AppNotification[];
};

const initialState: TNotificationsState = {
  items: [],
};

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    setNotifications: (state, action: PayloadAction<AppNotification[]>) => {
      state.items = action.payload;
    },
    addNotification: (state, action: PayloadAction<AppNotification>) => {
      // Idempotent — the same notification can arrive both from an optimistic
      // local dispatch (useNotify) and the realtime echo of its own insert.
      if (state.items.some((item) => item.id === action.payload.id)) return;
      state.items.unshift(action.payload);
    },
    markRead: (state, action: PayloadAction<string>) => {
      const notification = state.items.find((item) => item.id === action.payload);
      if (notification) notification.read = true;
    },
    resetNotifications: (state) => {
      state.items = [];
    },
  },
});

export const { setNotifications, addNotification, markRead, resetNotifications } =
  notificationsSlice.actions;
export default notificationsSlice.reducer;

export const selectNotifications = (state: RootState) => state.notifications.items;
export const selectUnreadNotificationCount = (state: RootState) =>
  state.notifications.items.filter((item) => !item.read).length;
