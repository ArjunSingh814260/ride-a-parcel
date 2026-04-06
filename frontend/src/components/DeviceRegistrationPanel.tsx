import { useState } from "react";
import { useAppSelector } from "@/store/hooks";
import { useRegisterDeviceMutation } from "@/store/ridepackApi";
import { getRtkErrorMessage } from "@/utils/errorMessage";
import { isFcmWebConfigured, requestWebFcmToken } from "@/lib/fcmWeb";

export const DeviceRegistrationPanel = () => {
  const accessToken = useAppSelector((s) => s.auth.accessToken);
  const [token, setToken] = useState(() => `web-test-${crypto.randomUUID().slice(0, 8)}`);
  const [deviceType, setDeviceType] = useState<"web" | "ios" | "android">("web");
  const [status, setStatus] = useState<string | null>(null);
  const [fcmLoading, setFcmLoading] = useState(false);

  const [registerDevice, regState] = useRegisterDeviceMutation();

  const handleRegister = async () => {
    setStatus(null);
    if (!accessToken) {
      setStatus("Sign in first");
      return;
    }
    try {
      const res = await registerDevice({ token: token.trim(), deviceType }).unwrap();
      setStatus(`Registered device id ${res.deviceTokenId}`);
    } catch (e) {
      setStatus(getRtkErrorMessage(e));
    }
  };

  const handleGetRealFcmToken = async () => {
    setStatus(null);
    setFcmLoading(true);
    try {
      const next = await requestWebFcmToken();
      setToken(next);
      setStatus("FCM token loaded — tap register to send it to the API.");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Failed to get FCM token");
    } finally {
      setFcmLoading(false);
    }
  };

  const fcmReady = isFcmWebConfigured();

  return (
    <section
      className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
      aria-labelledby="device-heading"
    >
      <h2 id="device-heading" className="text-lg font-semibold text-white">
        FCM device token
      </h2>
      <p className="mt-1 text-sm text-slate-400">
        Backend uses Firebase <strong className="text-slate-300">Admin</strong> (service account env
        vars). The browser needs the <strong className="text-slate-300">Web SDK config</strong> +
        <strong className="text-slate-300"> VAPID key</strong> to obtain a real{" "}
        <code className="text-emerald-400">registration token</code>. Never put{" "}
        <code className="text-amber-300">firebase-service-account.json</code> in the frontend.
      </p>

      <div className="mt-4 rounded-lg border border-slate-700 bg-slate-950/50 p-3">
        <p className="text-sm font-medium text-white">Real web push token</p>
        {fcmReady ? (
          <p className="mt-1 text-xs text-slate-500">
            Restart <code className="text-slate-400">npm run dev</code> after editing{" "}
            <code className="text-slate-400">frontend/.env</code> so{" "}
            <code className="text-slate-400">public/firebase-messaging-sw.js</code> is generated.
          </p>
        ) : (
          <p className="mt-1 text-xs text-amber-200/90">
            Add to <code className="text-amber-100">frontend/.env</code>:{" "}
            <code className="text-amber-100">VITE_FIREBASE_API_KEY</code>,{" "}
            <code className="text-amber-100">VITE_FIREBASE_AUTH_DOMAIN</code>,{" "}
            <code className="text-amber-100">VITE_FIREBASE_PROJECT_ID</code>,{" "}
            <code className="text-amber-100">VITE_FIREBASE_MESSAGING_SENDER_ID</code>,{" "}
            <code className="text-amber-100">VITE_FIREBASE_APP_ID</code>,{" "}
            <code className="text-amber-100">VITE_FIREBASE_VAPID_KEY</code> (Firebase Console → Cloud
            Messaging → Web Push certificates).
          </p>
        )}
        <button
          type="button"
          className="mt-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500 disabled:opacity-50"
          onClick={handleGetRealFcmToken}
          disabled={fcmLoading || !fcmReady}
          aria-label="Request notification permission and load FCM token"
        >
          {fcmLoading ? "Getting token…" : "Get real FCM token (browser)"}
        </button>
      </div>

      <p className="mt-4 text-sm text-slate-400">
        Manual / mock token (API smoke test only; push may not deliver):
      </p>
      <div className="mt-2 space-y-2">
        <input
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-500/40 focus:ring-2"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          aria-label="Device token string"
        />
        <select
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-500/40 focus:ring-2"
          value={deviceType}
          onChange={(e) => setDeviceType(e.target.value as "web" | "ios" | "android")}
          aria-label="Device type"
        >
          <option value="web">web</option>
          <option value="android">android</option>
          <option value="ios">ios</option>
        </select>
        <button
          type="button"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
          onClick={handleRegister}
          disabled={regState.isLoading || !accessToken}
          aria-label="Register device with backend"
        >
          POST /notifications/register-device
        </button>
        {status ? (
          <p className="text-sm text-amber-200" role="status">
            {status}
          </p>
        ) : null}
      </div>
    </section>
  );
};
