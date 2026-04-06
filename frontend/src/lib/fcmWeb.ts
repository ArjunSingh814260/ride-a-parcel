import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getMessaging, getToken, isSupported } from "firebase/messaging";

const readWebConfig = () => ({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? "",
});

export const isFcmWebConfigured = (): boolean => {
  const c = readWebConfig();
  return Boolean(
    c.apiKey &&
      c.authDomain &&
      c.projectId &&
      c.messagingSenderId &&
      c.appId &&
      import.meta.env.VITE_FIREBASE_VAPID_KEY
  );
};

let cachedApp: FirebaseApp | null = null;

const getOrInitApp = (): FirebaseApp => {
  if (cachedApp) {
    return cachedApp;
  }
  const existing = getApps()[0];
  if (existing) {
    cachedApp = existing;
    return cachedApp;
  }
  cachedApp = initializeApp(readWebConfig());
  return cachedApp;
};

/**
 * Browser FCM registration token (Web Push). Requires VITE_FIREBASE_* + VAPID key,
 * HTTPS or localhost, and notification permission.
 */
export const requestWebFcmToken = async (): Promise<string> => {
  if (!(await isSupported())) {
    throw new Error("Firebase Cloud Messaging is not supported in this browser.");
  }
  const perm = await Notification.requestPermission();
  if (perm !== "granted") {
    throw new Error("Notifications blocked or not granted.");
  }
  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
  if (!vapidKey) {
    throw new Error("Missing VITE_FIREBASE_VAPID_KEY (Web Push key in Firebase Console).");
  }
  const messaging = getMessaging(getOrInitApp());
  const token = await getToken(messaging, { vapidKey });
  if (!token) {
    throw new Error("FCM returned an empty token. Check firebase-messaging-sw.js and project config.");
  }
  return token;
};
