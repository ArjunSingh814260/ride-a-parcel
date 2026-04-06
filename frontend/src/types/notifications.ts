export type NotificationType =
  | "booking_request"
  | "booking_accepted"
  | "rider_at_pickup"
  | "parcel_picked_up"
  | "parcel_delivered"
  | "chat_message"
  | "payment_success"
  | "verification_update"
  | "system";

export const NOTIFICATION_TYPE_OPTIONS: NotificationType[] = [
  "booking_request",
  "booking_accepted",
  "rider_at_pickup",
  "parcel_picked_up",
  "parcel_delivered",
  "chat_message",
  "payment_success",
  "verification_update",
  "system",
];

export type NotificationItem = {
  id: string;
  title: string;
  message: string;
  type: string;
  referenceId: string | null;
  isRead: boolean;
  createdAt: string;
};

export type NotificationListData = {
  items: NotificationItem[];
  page: number;
  limit: number;
  total: number;
};

export type SendNotificationResult = {
  notification: NotificationItem;
  push: {
    attempted: number;
    successCount: number;
    failureCount: number;
    firebaseConfigured: boolean;
    invalidTokensRemoved: number;
  };
};
