import admin from "firebase-admin";
import { env, isFirebaseAdminConfigured } from "@/config/env.config";
import { logger } from "@/config/logger";

let initialized = false;

export const initFirebaseAdmin = (): void => {
  if (initialized) {
    return;
  }
  if (!isFirebaseAdminConfigured()) {
    logger.warn(
      "Firebase Admin not initialized: set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY"
    );
    return;
  }
  const privateKey = env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n");
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      privateKey,
    }),
  });
  initialized = true;
  logger.info("Firebase Admin initialized");
};

export const getFirebaseMessaging = (): admin.messaging.Messaging | null => {
  initFirebaseAdmin();
  if (!initialized) {
    return null;
  }
  return admin.messaging();
};
