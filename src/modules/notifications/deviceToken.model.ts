import mongoose, { Schema, Document, Model, Types } from "mongoose";
import type { DeviceType } from "@/modules/notifications/notification.constants";

export interface IDeviceToken extends Document {
  userId: Types.ObjectId;
  token: string;
  deviceType: DeviceType;
  createdAt: Date;
  updatedAt: Date;
}

const deviceTokenSchema = new Schema<IDeviceToken>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    token: { type: String, required: true, unique: true, trim: true },
    deviceType: { type: String, enum: ["ios", "android", "web"], required: true },
  },
  { timestamps: true }
);

deviceTokenSchema.index({ userId: 1, deviceType: 1 });

const DeviceToken: Model<IDeviceToken> = mongoose.model<IDeviceToken>(
  "DeviceToken",
  deviceTokenSchema
);

export default DeviceToken;
