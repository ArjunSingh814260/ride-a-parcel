/** Body for verify-pickup-otp and verify-delivery-otp (otp 4 digits each) */
export type VerifyParcelOtpBody = {
  bookingId: string;
  otp: string;
};
