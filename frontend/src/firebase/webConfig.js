/** Client-side Firebase config (public keys only). Must match `public/firebase-messaging-sw.js`. */
export const getFirebaseWebConfig = () => ({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? "",
});

export const getFirebaseVapidKey = () => (import.meta.env.VITE_FIREBASE_VAPID_KEY ?? "").trim();

export const isFirebaseWebConfigComplete = () => {
  const c = getFirebaseWebConfig();
  return Boolean(
    c.apiKey && c.authDomain && c.projectId && c.messagingSenderId && c.appId && getFirebaseVapidKey()
  );
};
