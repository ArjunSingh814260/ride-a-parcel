type BackendErrorBody = {
  success?: boolean;
  error?: { message?: string };
  message?: string;
};

export const getRtkErrorMessage = (err: unknown): string => {
  if (err && typeof err === "object" && "data" in err) {
    const data = (err as { data: BackendErrorBody }).data;
    if (data?.error?.message) {
      return data.error.message;
    }
    if (typeof data?.message === "string") {
      return data.message;
    }
  }
  if (err instanceof Error) {
    return err.message;
  }
  return "Request failed";
};
