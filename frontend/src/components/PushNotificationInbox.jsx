import React from "react";

const PushNotificationInbox = ({ notifications, pagination, unreadCount }) => (
  <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-md shadow-slate-900/5 ring-1 ring-slate-100">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
      <div>
        <h3 className="text-base font-semibold text-slate-900">In-app inbox</h3>
        <p className="mt-0.5 text-xs text-slate-500">Same data as GET /notifications</p>
      </div>
      {unreadCount !== null ? (
        <span className="inline-flex items-center rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-900">
          {unreadCount} unread
        </span>
      ) : null}
    </div>
    {notifications.length === 0 ? (
      <p className="mt-5 text-sm text-slate-600">
        No notifications yet — send one below or trigger domain events from the backend.
      </p>
    ) : (
      <ul className="mt-4 space-y-3">
        {notifications.map((n) => (
          <li
            key={n.id}
            className={`rounded-xl border px-4 py-3 text-sm transition ${
              n.isRead
                ? "border-slate-200/80 bg-slate-50/80"
                : "border-sky-200 bg-sky-50/60 shadow-sm"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold text-slate-900">{n.title}</p>
              {!n.isRead ? (
                <span className="shrink-0 rounded bg-sky-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  New
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-slate-600">{n.message}</p>
            <p className="mt-2 font-mono text-[11px] text-slate-500">
              {n.type} · {n.createdAt}
            </p>
          </li>
        ))}
      </ul>
    )}
    {pagination ? (
      <p className="mt-4 border-t border-slate-100 pt-3 text-center text-xs text-slate-500">
        Page {pagination.page} of {pagination.totalPages} · {pagination.total} total
      </p>
    ) : null}
  </div>
);

export default PushNotificationInbox;
