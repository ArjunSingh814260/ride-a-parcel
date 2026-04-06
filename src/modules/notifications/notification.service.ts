import mongoose from "mongoose";
import User from "@/modules/auth/models/User.model";
import Notification from "@/modules/notifications/notification.model";
import DeviceToken from "@/modules/notifications/deviceToken.model";
import { createError } from "@/utils/appError";
import { HTTP_STATUS } from "@/constants/http.constants";
import {
  dispatchMulticast,
  removeInvalidDeviceTokens,
} from "@/modules/notifications/notification.fcm";
import { isFirebaseAdminConfigured } from "@/config/env.config";
import type {
  ListNotificationsQuery,
  NotificationListItem,
  PublishNotificationInput,
  PushDispatchResult,
  RegisterDeviceBody,
} from "@/modules/notifications/notification.types";

const toListItem = (doc: {
  _id: unknown;
  title: string;
  message: string;
  type: string;
  referenceId?: unknown;
  isRead: boolean;
  createdAt: Date;
}): NotificationListItem => ({
  id: String(doc._id),
  title: doc.title,
  message: doc.message,
  type: doc.type,
  referenceId: doc.referenceId ? String(doc.referenceId) : null,
  isRead: doc.isRead,
  createdAt: doc.createdAt,
});

export const registerDeviceToken = async (
  userId: string,
  body: RegisterDeviceBody
): Promise<{ deviceTokenId: string }> => {
  const user = await User.findById(userId).select("isBlocked").lean().exec();
  if (!user) {
    throw createError("User not found", HTTP_STATUS.NOT_FOUND);
  }
  if (user.isBlocked) {
    throw createError("Cannot register device for blocked account", HTTP_STATUS.FORBIDDEN);
  }

  const doc = await DeviceToken.findOneAndUpdate(
    { token: body.token },
    { $set: { userId: new mongoose.Types.ObjectId(userId), deviceType: body.deviceType } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).exec();

  if (!doc) {
    throw createError("Failed to register device token", HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }

  return { deviceTokenId: doc._id.toString() };
};

const assertTargetUserReceivesNotifications = async (userId: string): Promise<void> => {
  const user = await User.findById(userId).select("isBlocked").lean().exec();
  if (!user) {
    throw createError("User not found", HTTP_STATUS.NOT_FOUND);
  }
  if (user.isBlocked) {
    throw createError("Cannot notify blocked user", HTTP_STATUS.FORBIDDEN);
  }
};

/**
 * Persists notification and dispatches FCM to all registered devices.
 * Use from booking/chat/payment services (no HTTP admin check).
 */
export const publishNotificationToUser = async (
  input: PublishNotificationInput
): Promise<{ notification: NotificationListItem; push: PushDispatchResult }> => {
  await assertTargetUserReceivesNotifications(input.userId);

  const doc = await Notification.create({
    userId: new mongoose.Types.ObjectId(input.userId),
    title: input.title,
    message: input.message,
    type: input.type,
    referenceId: input.referenceId ? new mongoose.Types.ObjectId(input.referenceId) : undefined,
    isRead: false,
  });

  const tokens = await DeviceToken.find({ userId: new mongoose.Types.ObjectId(input.userId) })
    .select("token")
    .lean()
    .exec()
    .then((rows) => rows.map((r) => r.token));

  const unreadCount = await Notification.countDocuments({
    userId: new mongoose.Types.ObjectId(input.userId),
    isRead: false,
  }).exec();

  const firebaseConfigured = isFirebaseAdminConfigured();
  const priority = input.priority ?? "high";
  const silent = Boolean(input.silent);
  const refStr = input.referenceId ?? "";

  let successCount = 0;
  let failureCount = 0;
  let invalidTokens: string[] = [];

  if (tokens.length > 0 && firebaseConfigured) {
    const dispatch = await dispatchMulticast({
      tokens,
      title: input.title,
      message: input.message,
      type: input.type,
      referenceId: refStr,
      silent,
      priority,
      badge: unreadCount,
    });
    successCount = dispatch.successCount;
    failureCount = dispatch.failureCount;
    invalidTokens = dispatch.invalidTokens;
  } else if (tokens.length > 0 && !firebaseConfigured) {
    failureCount = tokens.length;
  }

  const removed = await removeInvalidDeviceTokens(invalidTokens);

  const push: PushDispatchResult = {
    attempted: tokens.length,
    successCount,
    failureCount,
    firebaseConfigured,
    invalidTokensRemoved: removed,
  };

  return { notification: toListItem(doc), push };
};

export const listNotifications = async (
  userId: string,
  query: ListNotificationsQuery
): Promise<{ items: NotificationListItem[]; page: number; limit: number; total: number }> => {
  const filter = { userId: new mongoose.Types.ObjectId(userId) };
  const [total, rows] = await Promise.all([
    Notification.countDocuments(filter).exec(),
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .lean()
      .exec(),
  ]);

  return {
    items: rows.map((r) =>
      toListItem({
        _id: r._id,
        title: r.title,
        message: r.message,
        type: r.type,
        referenceId: r.referenceId,
        isRead: r.isRead,
        createdAt: r.createdAt,
      })
    ),
    page: query.page,
    limit: query.limit,
    total,
  };
};

export const getUnreadCount = async (userId: string): Promise<number> =>
  Notification.countDocuments({
    userId: new mongoose.Types.ObjectId(userId),
    isRead: false,
  }).exec();

export const markNotificationRead = async (
  userId: string,
  notificationId: string
): Promise<NotificationListItem> => {
  if (!mongoose.isValidObjectId(notificationId)) {
    throw createError("Invalid notification id", HTTP_STATUS.BAD_REQUEST);
  }
  const doc = await Notification.findOneAndUpdate(
    { _id: notificationId, userId: new mongoose.Types.ObjectId(userId) },
    { $set: { isRead: true } },
    { new: true }
  )
    .lean()
    .exec();

  if (!doc) {
    throw createError("Notification not found", HTTP_STATUS.NOT_FOUND);
  }

  return toListItem({
    _id: doc._id,
    title: doc.title,
    message: doc.message,
    type: doc.type,
    referenceId: doc.referenceId,
    isRead: doc.isRead,
    createdAt: doc.createdAt,
  });
};

export const markAllNotificationsRead = async (
  userId: string
): Promise<{ modifiedCount: number }> => {
  const result = await Notification.updateMany(
    { userId: new mongoose.Types.ObjectId(userId), isRead: false },
    { $set: { isRead: true } }
  ).exec();
  return { modifiedCount: result.modifiedCount ?? 0 };
};
