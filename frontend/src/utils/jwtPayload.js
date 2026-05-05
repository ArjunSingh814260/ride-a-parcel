import { getAuthToken } from "../api/api.js";

/** Reads `userId` from JWT payload (access token). */
export const getUserIdFromAccessToken = () => {
  const token = getAuthToken();
  if (!token) return "";
  try {
    const part = token.split(".")[1];
    if (!part) return "";
    const json = JSON.parse(
      atob(part.replace(/-/g, "+").replace(/_/g, "/"))
    );
    return typeof json.userId === "string" ? json.userId : "";
  } catch {
    return "";
  }
};
