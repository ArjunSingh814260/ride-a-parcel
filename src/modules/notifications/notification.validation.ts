import { z } from "zod";
import { NOTIFICATION_TYPES, DEVICE_TYPES } from "@/modules/notifications/notification.constants";

const objectIdString = z.string().regex(/^[a-f\d]{24}$/i, "Must be a valid 24-char hex id");

export const registerDeviceSchema = z.object({
  token: z.string().min(1).max(512),
  deviceType: z.enum(DEVICE_TYPES),
});

export const sendNotificationSchema = z.object({
  userId: objectIdString,
  title: z.string().min(1).max(200),
  message: z.string().min(1).max(2000),
  type: z.enum(NOTIFICATION_TYPES),
  referenceId: objectIdString.optional(),
  silent: z.boolean().optional(),
  priority: z.enum(["high", "normal"]).optional(),
});

export const listNotificationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
