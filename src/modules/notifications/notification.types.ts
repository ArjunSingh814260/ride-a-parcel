import type { NotificationType } from "@/modules/notifications/notification.constants";

export type RegisterDeviceBody = {
  token: string;
  deviceType: "ios" | "android" | "web";
};

export type SendNotificationBody = {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  referenceId?: string;
  /** Data-only push (no system banner); client handles in foreground/background. */
  silent?: boolean;
  /** Android channel priority; default high for time-sensitive parcel events. */
  priority?: "high" | "normal";
};

export type ListNotificationsQuery = {
  page: number;
  limit: number;
};

export type NotificationListItem = {
  id: string;
  title: string;
  message: string;
  type: string;
  referenceId: string | null;
  isRead: boolean;
  createdAt: Date;
};

export type PublishNotificationInput = {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  referenceId?: string;
  silent?: boolean;
  priority?: "high" | "normal";
};

export type PushDispatchResult = {
  attempted: number;
  successCount: number;
  failureCount: number;
  firebaseConfigured: boolean;
  invalidTokensRemoved: number;
};
