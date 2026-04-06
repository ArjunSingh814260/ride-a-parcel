import type { Response, NextFunction } from "express";
import { asyncHandler } from "@/middlewares/asyncHandler";
import type { AuthRequest } from "@/middlewares/auth";
import { createError } from "@/utils/appError";
import { HTTP_STATUS } from "@/constants/http.constants";
import User from "@/modules/auth/models/User.model";

/** Loads DB role; JWT does not carry role in this codebase. */
export const requireAdmin = asyncHandler(
  async (req: AuthRequest, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.user?.userId) {
      throw createError("Unauthorized", HTTP_STATUS.UNAUTHORIZED);
    }
    const user = await User.findById(req.user.userId).select("role isBlocked").lean().exec();
    if (!user) {
      throw createError("Unauthorized", HTTP_STATUS.UNAUTHORIZED);
    }
    if (user.isBlocked) {
      throw createError("Forbidden", HTTP_STATUS.FORBIDDEN);
    }
    if (user.role !== "admin") {
      throw createError("Forbidden: admin only", HTTP_STATUS.FORBIDDEN);
    }
    next();
  }
);
