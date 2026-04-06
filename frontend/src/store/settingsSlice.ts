import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

const readBase = (): string => {
  if (typeof localStorage === "undefined") {
    return import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";
  }
  return (
    localStorage.getItem("ridepack_api_base") ??
    import.meta.env.VITE_API_URL ??
    "http://localhost:3000/api"
  ).replace(/\/$/, "");
};

type SettingsState = {
  apiBaseUrl: string;
};

export const settingsSlice = createSlice({
  name: "settings",
  initialState: { apiBaseUrl: readBase() } satisfies SettingsState,
  reducers: {
    setApiBaseUrl: (state, action: PayloadAction<string>) => {
      const next = action.payload.trim().replace(/\/$/, "");
      state.apiBaseUrl = next;
      localStorage.setItem("ridepack_api_base", next);
    },
  },
});

export const { setApiBaseUrl } = settingsSlice.actions;
