export const NOTIFICATION_TYPES = [
  "booking_request",
  "booking_accepted",
  "rider_at_pickup",
  "parcel_picked_up",
  "parcel_delivered",
  "chat_message",
  "payment_success",
  "verification_update",
  "system",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const DEVICE_TYPES = ["ios", "android", "web"] as const;

export type DeviceType = (typeof DEVICE_TYPES)[number];
