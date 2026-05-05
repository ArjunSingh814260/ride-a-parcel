import React from "react";

const PushNotificationsBrowserCard = ({
  configOk,
  supported,
  statusMessage,
  lastForegroundPayload,
  fcmToken,
  isBusy,
  onEnablePush,
  onUnregister,
  onRefreshInbox,
}) => (
  <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-md shadow-emerald-900/5 ring-1 ring-emerald-50">
    <div className="flex flex-col gap-2 border-b border-emerald-100/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">Browser push (FCM)</h2>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Paste a JWT, enable notifications, then register this browser for that user.
        </p>
      </div>
      <span className="inline-flex w-fit items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-900">
        Local test · 5173
      </span>
    </div>
    <div className="mt-4 flex flex-wrap gap-2">
      <span
        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
          configOk ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"
        }`}
      >
        Firebase env: {configOk ? "OK" : "incomplete"}
      </span>
      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">
        FCM: {supported === null ? "…" : supported ? "supported" : "no"}
      </span>
    </div>
    <p className="mt-3 text-xs leading-relaxed text-slate-500">
      <code className="rounded bg-slate-100 px-1 font-mono">localhost</code> or HTTPS.{" "}
      <strong className="text-slate-700">Env must match</strong>{" "}
      <code className="font-mono">public/firebase-messaging-sw.js</code> (same Firebase project). With this tab{" "}
      <strong className="text-slate-700">in the foreground</strong>, the browser does not show a push banner unless we
      handle it — this page uses <code className="font-mono">onMessage</code> + a system notification.
    </p>
    {lastForegroundPayload ? (
      <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-xs text-emerald-950">
        <p className="font-semibold">Last message (foreground)</p>
        <p className="mt-1 font-medium">{lastForegroundPayload.title}</p>
        <p className="text-emerald-900/90">{lastForegroundPayload.body}</p>
        <p className="mt-1 font-mono text-[10px] text-emerald-800/80">{lastForegroundPayload.at}</p>
      </div>
    ) : null}
    {statusMessage ? (
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800" role="status">
        {statusMessage}
      </div>
    ) : null}
    <div className="mt-5 flex flex-wrap gap-2">
      <button
        type="button"
        onClick={onEnablePush}
        disabled={isBusy || supported === false}
        className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-50"
      >
        {isBusy ? "Working…" : "Enable push & register token"}
      </button>
      <button
        type="button"
        onClick={onUnregister}
        disabled={isBusy}
        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 disabled:opacity-50"
      >
        Remove token
      </button>
      <button
        type="button"
        onClick={onRefreshInbox}
        disabled={isBusy}
        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 disabled:opacity-50"
      >
        Refresh inbox
      </button>
    </div>
    {fcmToken ? (
      <div className="mt-5 rounded-xl border border-slate-200 bg-slate-900/5 p-3">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-600">FCM token (truncated)</p>
        <p className="mt-1 break-all font-mono text-[11px] leading-relaxed text-slate-700">
          {fcmToken.length > 96 ? `${fcmToken.slice(0, 96)}…` : fcmToken}
        </p>
      </div>
    ) : null}
  </div>
);

export default PushNotificationsBrowserCard;
