import { randomInt } from "node:crypto";

/** Login phone OTP uses `src/utils/otpGenerator.ts` (4-digit). */

const randomFourDigitNumeric = (): string =>
  randomInt(0, 10_000)
    .toString()
    .padStart(4, "0");

/** 4-digit (0000–9999) — sender `User.profileOtp` / pickup handoff (Veriff, backfill, ensure). */
export const generateOtp = (): string => randomFourDigitNumeric();

/** 4-digit (0000–9999) — receiver `Booking.deliveryOtp` per booking. */
export const generateDeliveryOtp = (): string => randomFourDigitNumeric();
