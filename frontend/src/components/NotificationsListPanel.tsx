import { useAppSelector } from "@/store/hooks";
import {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/store/ridepackApi";
import { getRtkErrorMessage } from "@/utils/errorMessage";

export const NotificationsListPanel = () => {
  const accessToken = useAppSelector((s) => s.auth.accessToken);
  const skip = !accessToken;

  const list = useGetNotificationsQuery({ page: 1, limit: 20 }, { skip });
  const unread = useGetUnreadCountQuery(undefined, { skip });
  const [markRead] = useMarkNotificationReadMutation();
  const [markAll] = useMarkAllNotificationsReadMutation();

  const handleMarkOne = async (id: string) => {
    try {
      await markRead(id).unwrap();
    } catch {
      /* RTK refetch handles list */
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAll().unwrap();
    } catch {
      /* noop */
    }
  };

  const listError = list.isError ? getRtkErrorMessage(list.error) : null;
  const unreadError = unread.isError ? getRtkErrorMessage(unread.error) : null;

  return (
    <section
      className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
      aria-labelledby="notif-list-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="notif-list-heading" className="text-lg font-semibold text-white">
          Your notifications
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-200"
            aria-live="polite"
          >
            Unread: {skip ? "—" : unread.isLoading ? "…" : (unread.data?.unreadCount ?? 0)}
          </span>
          <button
            type="button"
            className="rounded-lg bg-slate-700 px-3 py-1.5 text-sm text-white hover:bg-slate-600 disabled:opacity-50"
            onClick={() => {
              void list.refetch();
              void unread.refetch();
            }}
            disabled={skip}
            aria-label="Refresh notifications"
          >
            Refresh
          </button>
          <button
            type="button"
            className="rounded-lg bg-emerald-700 px-3 py-1.5 text-sm text-white hover:bg-emerald-600 disabled:opacity-50"
            onClick={() => void handleMarkAll()}
            disabled={skip || !accessToken}
            aria-label="Mark all notifications read"
          >
            Mark all read
          </button>
        </div>
      </div>

      {!accessToken ? (
        <p className="mt-3 text-sm text-slate-500">Sign in to load notifications.</p>
      ) : null}
      {listError ? <p className="mt-2 text-sm text-red-300">{listError}</p> : null}
      {unreadError ? <p className="mt-1 text-sm text-red-300">{unreadError}</p> : null}

      <ul className="mt-4 space-y-2" aria-label="Notification list">
        {list.isLoading ? (
          <li className="text-sm text-slate-500">Loading…</li>
        ) : null}
        {(list.data?.items ?? []).map((n) => (
          <li
            key={n.id}
            className={`rounded-lg border px-3 py-2 text-sm ${
              n.isRead ? "border-slate-800 bg-slate-950/40 text-slate-400" : "border-emerald-900/50 bg-emerald-950/20 text-slate-100"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium text-white">{n.title}</p>
                <p className="text-slate-300">{n.message}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {n.type}
                  {n.referenceId ? ` · ref ${n.referenceId}` : ""} ·{" "}
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              {!n.isRead ? (
                <button
                  type="button"
                  className="shrink-0 rounded bg-slate-700 px-2 py-1 text-xs text-white hover:bg-slate-600"
                  onClick={() => void handleMarkOne(n.id)}
                  aria-label={`Mark notification ${n.title} as read`}
                >
                  Mark read
                </button>
              ) : null}
            </div>
          </li>
        ))}
        {list.data?.items.length === 0 && !list.isLoading ? (
          <li className="text-sm text-slate-500">No notifications yet.</li>
        ) : null}
      </ul>
    </section>
  );
};
