import { createApi, fetchBaseQuery, type BaseQueryFn, type FetchArgs } from "@reduxjs/toolkit/query/react";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { ApiSuccessEnvelope } from "@/types/api";
import type { VerifyOtpResponseData } from "@/types/auth";
import type { NotificationListData, NotificationType, SendNotificationResult } from "@/types/notifications";

type ApiStateSlice = {
  auth: { accessToken: string };
  settings: { apiBaseUrl: string };
};

const buildBaseQuery = (baseUrl: string) =>
  fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as ApiStateSlice).auth.accessToken;
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      headers.set("Content-Type", "application/json");
      return headers;
    },
  });

export const dynamicBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extra
) => {
  const baseUrl = (api.getState() as ApiStateSlice).settings.apiBaseUrl;
  return buildBaseQuery(baseUrl)(args, api, extra);
};

export const ridepackApi = createApi({
  reducerPath: "ridepackApi",
  baseQuery: dynamicBaseQuery,
  tagTypes: ["Notification", "Unread"],
  endpoints: (builder) => ({
    sendOtp: builder.mutation<{ message?: string }, { phoneNumber: string; countryCode?: string }>({
      query: (body) => ({ url: "/auth/send-otp", method: "POST", body }),
      transformResponse: (r: ApiSuccessEnvelope<unknown> & { message?: string }) => ({
        message: r.message ?? "OTP sent",
      }),
    }),
    verifyOtp: builder.mutation<
      VerifyOtpResponseData,
      { phoneNumber: string; countryCode?: string; otp: string }
    >({
      query: (body) => ({ url: "/auth/verify-otp", method: "POST", body }),
      transformResponse: (r: ApiSuccessEnvelope<VerifyOtpResponseData>) => {
        const d = r.data;
        if (!d) {
          throw new Error("Invalid verify response");
        }
        return d;
      },
    }),
    registerDevice: builder.mutation<{ deviceTokenId: string }, { token: string; deviceType: string }>({
      query: (body) => ({ url: "/notifications/register-device", method: "POST", body }),
      transformResponse: (r: ApiSuccessEnvelope<{ deviceTokenId: string }>) => {
        const d = r.data;
        if (!d) {
          throw new Error("No data");
        }
        return d;
      },
      invalidatesTags: [],
    }),
    sendNotification: builder.mutation<
      SendNotificationResult,
      {
        userId: string;
        title: string;
        message: string;
        type: NotificationType;
        referenceId?: string;
        silent?: boolean;
        priority?: "high" | "normal";
      }
    >({
      query: (body) => ({ url: "/notifications/send", method: "POST", body }),
      transformResponse: (r: ApiSuccessEnvelope<SendNotificationResult>) => {
        const d = r.data;
        if (!d) {
          throw new Error("No data");
        }
        return d;
      },
      invalidatesTags: ["Notification", "Unread"],
    }),
    getNotifications: builder.query<NotificationListData, { page?: number; limit?: number }>({
      query: ({ page = 1, limit = 20 }) => ({
        url: "/notifications",
        params: { page, limit },
      }),
      transformResponse: (r: ApiSuccessEnvelope<NotificationListData>) => {
        const d = r.data;
        if (!d) {
          throw new Error("No data");
        }
        return d;
      },
      providesTags: [{ type: "Notification", id: "LIST" }],
    }),
    getUnreadCount: builder.query<{ unreadCount: number }, void>({
      query: () => ({ url: "/notifications/unread-count" }),
      transformResponse: (r: ApiSuccessEnvelope<{ unreadCount: number }>) => {
        const d = r.data;
        if (!d) {
          throw new Error("No data");
        }
        return d;
      },
      providesTags: [{ type: "Unread", id: "COUNT" }],
    }),
    markNotificationRead: builder.mutation<{ notification: unknown }, string>({
      query: (id) => ({ url: `/notifications/${id}/read`, method: "PATCH" }),
      transformResponse: (r: ApiSuccessEnvelope<{ notification: unknown }>) => {
        const d = r.data;
        if (!d) {
          throw new Error("No data");
        }
        return d;
      },
      invalidatesTags: [{ type: "Notification", id: "LIST" }, { type: "Unread", id: "COUNT" }],
    }),
    markAllNotificationsRead: builder.mutation<{ modifiedCount: number }, void>({
      query: () => ({ url: "/notifications/read-all", method: "PATCH" }),
      transformResponse: (r: ApiSuccessEnvelope<{ modifiedCount: number }>) => {
        const d = r.data;
        if (!d) {
          throw new Error("No data");
        }
        return d;
      },
      invalidatesTags: [{ type: "Notification", id: "LIST" }, { type: "Unread", id: "COUNT" }],
    }),
  }),
});

export const {
  useSendOtpMutation,
  useVerifyOtpMutation,
  useRegisterDeviceMutation,
  useSendNotificationMutation,
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} = ridepackApi;
