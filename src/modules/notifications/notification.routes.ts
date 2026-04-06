import { Router } from "express";
import { authenticate } from "@/middlewares/auth";
import { requireAdmin } from "@/middlewares/requireAdmin";
import { validateZod, validateZodQuery } from "@/middlewares/zodValidation";
import {
  listNotificationsQuerySchema,
  registerDeviceSchema,
  sendNotificationSchema,
} from "@/modules/notifications/notification.validation";
import {
  listNotificationsController,
  markAllReadController,
  markReadController,
  registerDeviceController,
  sendNotificationController,
  unreadCountController,
} from "@/modules/notifications/notification.controller";

const router = Router();

router.post(
  "/register-device",
  authenticate,
  validateZod(registerDeviceSchema),
  registerDeviceController
);
router.post(
  "/send",
  authenticate,
  requireAdmin,
  validateZod(sendNotificationSchema),
  sendNotificationController
);
router.get("/unread-count", authenticate, unreadCountController);
router.patch("/read-all", authenticate, markAllReadController);
router.patch("/:id/read", authenticate, markReadController);
router.get(
  "/",
  authenticate,
  validateZodQuery(listNotificationsQuerySchema),
  listNotificationsController
);

export default router;
