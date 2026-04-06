import { configureStore } from "@reduxjs/toolkit";
import { ridepackApi } from "@/store/ridepackApi";
import { authSlice } from "@/store/authSlice";
import { settingsSlice } from "@/store/settingsSlice";

export const store = configureStore({
  reducer: {
    [ridepackApi.reducerPath]: ridepackApi.reducer,
    auth: authSlice.reducer,
    settings: settingsSlice.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(ridepackApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
