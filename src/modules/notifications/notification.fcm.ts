import type { Messaging, MulticastMessage } from "firebase-admin/messaging";
import { getFirebaseMessaging } from "@/config/firebase";
import { logger } from "@/config/logger";
import DeviceToken from "@/modules/notifications/deviceToken.model";

const INVALID_TOKEN_CODES = new Set([
  "messaging/invalid-registration-token",
  "messaging/registration-token-not-registered",
  "messaging/unregistered",
]);

const shouldRemoveToken = (code: string | undefined): boolean =>
  Boolean(code && INVALID_TOKEN_CODES.has(code));

export type FcmDispatchParams = {
  tokens: string[];
  title: string;
  message: string;
  type: string;
  referenceId: string;
  silent: boolean;
  priority: "high" | "normal";
  badge: number;
};

export const dispatchMulticast = async (
  params: FcmDispatchParams
): Promise<{ successCount: number; failureCount: number; invalidTokens: string[] }> => {
  const messaging: Messaging | null = getFirebaseMessaging();
  if (!messaging || params.tokens.length === 0) {
    return { successCount: 0, failureCount: 0, invalidTokens: [] };
  }

  const dataPayload: Record<string, string> = {
    type: params.type,
    referenceId: params.referenceId,
    click_action: "FLUTTER_NOTIFICATION_CLICK",
  };

  const multicast: MulticastMessage = params.silent
    ? {
        tokens: params.tokens,
        data: {
          ...dataPayload,
          title: params.title,
          body: params.message,
          silent: "1",
        },
        android: { priority: params.priority },
        apns: {
          headers: { "apns-priority": "5" },
          payload: { aps: { "content-available": 1, badge: params.badge } },
        },
      }
    : {
        tokens: params.tokens,
        notification: { title: params.title, body: params.message },
        data: dataPayload,
        android: { priority: params.priority },
        apns: {
          payload: {
            aps: {
              sound: "default",
              badge: params.badge,
            },
          },
        },
      };

  try {
    const batch = await messaging.sendEachForMulticast(multicast);
    const invalidTokens: string[] = [];
    batch.responses.forEach((resp, idx) => {
      if (resp.success) {
        return;
      }
      const code = resp.error?.code;
      if (shouldRemoveToken(code)) {
        invalidTokens.push(params.tokens[idx]);
      }
    });
    return {
      successCount: batch.successCount,
      failureCount: batch.failureCount,
      invalidTokens,
    };
  } catch (e) {
    logger.error(`FCM sendEachForMulticast failed: ${e instanceof Error ? e.message : String(e)}`);
    return { successCount: 0, failureCount: params.tokens.length, invalidTokens: [] };
  }
};

export const removeInvalidDeviceTokens = async (tokens: string[]): Promise<number> => {
  if (tokens.length === 0) {
    return 0;
  }
  const result = await DeviceToken.deleteMany({ token: { $in: tokens } }).exec();
  return result.deletedCount ?? 0;
};
