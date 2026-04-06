export type ApiSuccessEnvelope<T> = {
  success: boolean;
  status?: string;
  data?: T;
  message?: string;
};
