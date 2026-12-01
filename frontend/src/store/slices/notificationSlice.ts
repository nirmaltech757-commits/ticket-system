import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type NotificationType = "success" | "error" | "loading";

interface NotificationState {
  id: number;
  type: NotificationType;
  message: string;
}

const initialState: NotificationState = {
  id: 0,
  type: "success",
  message: "",
};

const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    showNotification(
      state,
      action: PayloadAction<{ type: NotificationType; message: string }>,
    ) {
      state.id += 1;
      state.type = action.payload.type;
      state.message = action.payload.message;
    },
    clearNotification(state) {
      state.message = "";
    },
  },
});

export const { showNotification, clearNotification } =
  notificationSlice.actions;
export default notificationSlice.reducer;
