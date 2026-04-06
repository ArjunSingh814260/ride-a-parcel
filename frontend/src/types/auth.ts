export type VerifyOtpResponseData = {
  user: {
    id: string;
    role?: string;
    phoneNumber?: string;
    countryCode?: string;
  };
  accessToken: string;
  refreshToken: string;
};
