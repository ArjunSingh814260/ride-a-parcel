import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

const readToken = (): string =>
  typeof localStorage !== "undefined" ? localStorage.getItem("ridepack_access_token") ?? "" : "";

const readRefresh = (): string =>
  typeof localStorage !== "undefined" ? localStorage.getItem("ridepack_refresh_token") ?? "" : "";

type AuthState = {
  accessToken: string;
  refreshToken: string;
};

const initialState: AuthState = {
  accessToken: readToken(),
  refreshToken: readRefresh(),
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ accessToken: string; refreshToken?: string }>
    ) => {
      state.accessToken = action.payload.accessToken;
      if (action.payload.refreshToken) {
        state.refreshToken = action.payload.refreshToken;
        localStorage.setItem("ridepack_refresh_token", action.payload.refreshToken);
      }
      localStorage.setItem("ridepack_access_token", action.payload.accessToken);
    },
    logout: (state) => {
      state.accessToken = "";
      state.refreshToken = "";
      localStorage.removeItem("ridepack_access_token");
      localStorage.removeItem("ridepack_refresh_token");
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
