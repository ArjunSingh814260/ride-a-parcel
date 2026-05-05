import { getApp, getApps, initializeApp } from "firebase/app";
import { getFirebaseWebConfig } from "./webConfig.js";

/** Single default app — avoids "Firebase App already exists" on re-clicks / HMR. */
export const getOrInitFirebaseApp = () => {
  const config = getFirebaseWebConfig();
  if (getApps().length > 0) return getApp();
  return initializeApp(config);
};
