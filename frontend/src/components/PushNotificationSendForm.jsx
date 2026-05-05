import React from "react";

const PushNotificationSendForm = ({
  targetUserId,
  onTargetUserIdChange,
  title,
  onTitleChange,
  body,
  onBodyChange,
  type,
  onTypeChange,
  onSend,
  onUseMyUserId,
  isBusy,
}) => (
  <div className="mt-8 overflow-hidden rounded-2xl border border-violet-200/80 bg-gradient-to-br from-violet-50 via-white to-indigo-50/80 shadow-sm ring-1 ring-violet-100">
    <div className="border-b border-violet-100 bg-white/60 px-5 py-4">
      <h3 className="text-base font-semibold tracking-tight text-violet-950">
        Send notification
      </h3>
      <p className="mt-1 text-sm text-violet-900/70">
        Any signed-in user can call{" "}
        <code className="rounded bg-violet-100/80 px-1.5 py-0.5 font-mono text-xs text-violet-900">
          POST /notifications/send
        </code>
        . The target user must have registered an FCM device token to get a push; everyone gets an in-app row.
      </p>
    </div>
    <div className="space-y-4 p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <label className="min-w-0 flex-1 text-sm font-medium text-slate-800">
          Recipient user ID
          <input
            value={targetUserId}
            onChange={(e) => onTargetUserIdChange(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 shadow-sm outline-none ring-slate-200/80 transition focus:border-violet-400 focus:ring-2 focus:ring-violet-300/60"
            placeholder="MongoDB ObjectId of the user"
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        <button
          type="button"
          onClick={onUseMyUserId}
          className="shrink-0 rounded-xl border border-violet-300 bg-white px-4 py-2 text-sm font-medium text-violet-900 shadow-sm hover:bg-violet-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          Use my user ID
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-800">
          type
          <input
            value={type}
            onChange={(e) => onTypeChange(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-300/60"
          />
        </label>
        <label className="text-sm font-medium text-slate-800 sm:col-span-2">
          Title
          <input
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-300/60"
          />
        </label>
      </div>
      <label className="block text-sm font-medium text-slate-800">
        Message
        <textarea
          value={body}
          onChange={(e) => onBodyChange(e.target.value)}
          rows={3}
          className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-300/60"
        />
      </label>
      <button
        type="button"
        onClick={onSend}
        disabled={isBusy || !targetUserId.trim()}
        className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:from-violet-500 hover:to-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        {isBusy ? "Sending…" : "Send notification"}
      </button>
    </div>
  </div>
);

export default PushNotificationSendForm;
