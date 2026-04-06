import { useState } from "react";
import { useAppSelector } from "@/store/hooks";
import { useSendNotificationMutation } from "@/store/ridepackApi";
import { NOTIFICATION_TYPE_OPTIONS, type NotificationType } from "@/types/notifications";
import { getRtkErrorMessage } from "@/utils/errorMessage";

export const AdminSendPanel = () => {
  const accessToken = useAppSelector((s) => s.auth.accessToken);
  const [userId, setUserId] = useState("");
  const [title, setTitle] = useState("Parcel picked up");
  const [message, setMessage] = useState("Your parcel has been picked up by the rider.");
  const [type, setType] = useState<NotificationType>("parcel_picked_up");
  const [referenceId, setReferenceId] = useState("");
  const [silent, setSilent] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const [sendNotification, sendState] = useSendNotificationMutation();

  const handleSend = async () => {
    setStatus(null);
    if (!accessToken) {
      setStatus("Sign in as admin first");
      return;
    }
    if (!userId.trim()) {
      setStatus("Target userId required");
      return;
    }
    try {
      const res = await sendNotification({
        userId: userId.trim(),
        title: title.trim(),
        message: message.trim(),
        type,
        referenceId: referenceId.trim() || undefined,
        silent,
        priority: "high",
      }).unwrap();
      setStatus(
        `Saved + push attempted=${res.push.attempted} ok=${res.push.successCount} fail=${res.push.failureCount} firebase=${String(res.push.firebaseConfigured)}`
      );
    } catch (e) {
      setStatus(getRtkErrorMessage(e));
    }
  };

  return (
    <section
      className="rounded-xl border border-amber-900/40 bg-amber-950/20 p-4"
      aria-labelledby="admin-send-heading"
    >
      <h2 id="admin-send-heading" className="text-lg font-semibold text-amber-100">
        Admin: send notification
      </h2>
      <p className="mt-1 text-sm text-amber-200/80">
        Requires JWT for a user with <code className="text-amber-300">role: admin</code> in MongoDB.
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <input
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-amber-500/30 focus:ring-2 sm:col-span-2"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          placeholder="Target user MongoDB id"
          aria-label="Target user id"
        />
        <input
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-amber-500/30 focus:ring-2 sm:col-span-2"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Title"
        />
        <textarea
          className="min-h-[72px] rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-amber-500/30 focus:ring-2 sm:col-span-2"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-label="Message body"
        />
        <select
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-amber-500/30 focus:ring-2"
          value={type}
          onChange={(e) => setType(e.target.value as NotificationType)}
          aria-label="Notification type"
        >
          {NOTIFICATION_TYPE_OPTIONS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <input
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-amber-500/30 focus:ring-2"
          value={referenceId}
          onChange={(e) => setReferenceId(e.target.value)}
          placeholder="referenceId (optional)"
          aria-label="Reference id"
        />
        <label className="flex items-center gap-2 text-sm text-slate-300 sm:col-span-2">
          <input type="checkbox" checked={silent} onChange={(e) => setSilent(e.target.checked)} />
          Silent (data-only) push
        </label>
        <button
          type="button"
          className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-amber-500 disabled:opacity-50 sm:col-span-2"
          onClick={handleSend}
          disabled={sendState.isLoading}
          aria-label="Send notification"
        >
          POST /notifications/send
        </button>
      </div>
      {status ? (
        <p className="mt-3 text-sm text-amber-100" role="status">
          {status}
        </p>
      ) : null}
    </section>
  );
};
