import type { Response } from "express";
import { asyncHandler } from "@/middlewares/asyncHandler";
import { sendCreated, sendSuccess } from "@/utils/responseFormatter";
import { createError } from "@/utils/appError";
import { HTTP_STATUS } from "@/constants/http.constants";
import type { AuthRequest } from "@/middlewares/auth";
import * as notificationService from "@/modules/notifications/notification.service";
import type {
  ListNotificationsQuery,
  RegisterDeviceBody,
  SendNotificationBody,
} from "@/modules/notifications/notification.types";

export const registerDeviceController = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.user?.userId) throw createError("Unauthorized", HTTP_STATUS.UNAUTHORIZED);
    const body = req.body as RegisterDeviceBody;
    const result = await notificationService.registerDeviceToken(req.user.userId, body);
    sendCreated(res, { data: result, message: "Device registered" });
  }
);

export const sendNotificationController = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    const body = req.body as SendNotificationBody;
    const result = await notificationService.publishNotificationToUser(body);
    sendCreated(res, { data: result, message: "Notification created" });
  }
);

export const listNotificationsController = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.user?.userId) throw createError("Unauthorized", HTTP_STATUS.UNAUTHORIZED);
    const query = req.query as unknown as ListNotificationsQuery;
    const result = await notificationService.listNotifications(req.user.userId, query);
    sendSuccess(res, { data: result });
  }
);

export const unreadCountController = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.user?.userId) throw createError("Unauthorized", HTTP_STATUS.UNAUTHORIZED);
    const unreadCount = await notificationService.getUnreadCount(req.user.userId);
    sendSuccess(res, { data: { unreadCount } });
  }
);

export const markReadController = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.user?.userId) throw createError("Unauthorized", HTTP_STATUS.UNAUTHORIZED);
    const id = String(req.params.id ?? "");
    const item = await notificationService.markNotificationRead(req.user.userId, id);
    sendSuccess(res, { data: { notification: item }, message: "Marked as read" });
  }
);

export const markAllReadController = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.user?.userId) throw createError("Unauthorized", HTTP_STATUS.UNAUTHORIZED);
    const result = await notificationService.markAllNotificationsRead(req.user.userId);
    sendSuccess(res, { data: result, message: "All notifications marked read" });
  }
);
