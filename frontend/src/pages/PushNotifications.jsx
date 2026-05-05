import React, { useCallback, useEffect, useState } from "react";
import { getMessaging, getToken, isSupported, onMessage } from "firebase/messaging";
import { getOrInitFirebaseApp } from "../firebase/app.js";
import api, { getApiErrorMessage } from "../api/api.js";
import PushNotificationSendForm from "../components/PushNotificationSendForm.jsx";
import PushNotificationInbox from "../components/PushNotificationInbox.jsx";
import PushNotificationsBrowserCard from "../components/PushNotificationsBrowserCard.jsx";
import {
  getFirebaseWebConfig,
  getFirebaseVapidKey,
  isFirebaseWebConfigComplete,
} from "../firebase/webConfig.js";
import { getUserIdFromAccessToken } from "../utils/jwtPayload.js";

const PushNotifications = () => {
  const [supported, setSupported] = useState(null);
  const [lastForegroundPayload, setLastForegroundPayload] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [fcmToken, setFcmToken] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [targetUserId, setTargetUserId] = useState("");
  const [sendTitle, setSendTitle] = useState("Test push");
  const [sendBody, setSendBody] = useState("Hello from RidePack test UI");
  const [sendType, setSendType] = useState("test_push");

  const configOk = isFirebaseWebConfigComplete();

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const ok = await isSupported();
      if (!cancelled) setSupported(ok);
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadInbox = useCallback(async () => {
    setStatusMessage("");
    try {
      const res = await api.get("/notifications", { params: { page: 1, limit: 20 } });
      const payload = res?.data ?? {};
      setNotifications(Array.isArray(payload.data) ? payload.data : []);
      setPagination(payload.pagination ?? null);
    } catch (error) {
      setStatusMessage(getApiErrorMessage(error) || "Failed to load notifications");
    }
  }, []);

  const loadUnread = useCallback(async () => {
    try {
      const res = await api.get("/notifications/unread-count");
      const count = res?.data?.data?.count ?? res?.data?.count;
      setUnreadCount(typeof count === "number" ? count : null);
    } catch {
      setUnreadCount(null);
    }
  }, []);

  useEffect(() => {
    void loadInbox();
    void loadUnread();
  }, [loadInbox, loadUnread]);

  /** Web: system notifications do not auto-show while this tab is focused — show via onMessage. */
  useEffect(() => {
    if (!configOk || supported === false) return undefined;
    let unsub = () => {};
    const run = async () => {
      if (!(await isSupported())) return;
      try {
        const messaging = getMessaging(getOrInitFirebaseApp());
        unsub = onMessage(messaging, (payload) => {
          const title = payload.notification?.title ?? payload.data?.title ?? "RidePack";
          const body =
            payload.notification?.body ?? payload.data?.message ?? payload.data?.body ?? "";
          setLastForegroundPayload({ title, body, at: new Date().toISOString() });
          if (Notification.permission === "granted" && (title || body)) {
            try {
              new Notification(title || "RidePack", {
                body: body || undefined,
                tag: "ridepack-fcm-foreground",
              });
            } catch {
              // ignore Notification ctor errors (e.g. some Safari modes)
            }
          }
          void loadInbox();
          void loadUnread();
        });
      } catch {
        // messaging unavailable
      }
    };
    void run();
    return () => {
      unsub();
    };
  }, [configOk, supported, loadInbox, loadUnread]);

  const handleEnablePush = async () => {
    setStatusMessage("");
    setIsBusy(true);
    try {
      if (!configOk) {
        setStatusMessage("Set VITE_FIREBASE_* and VITE_FIREBASE_VAPID_KEY in frontend .env");
        return;
      }
      if (supported === false) {
        setStatusMessage("Firebase Messaging is not supported in this browser.");
        return;
      }
      if ((await Notification.requestPermission()) !== "granted") {
        setStatusMessage("Notification permission was not granted.");
        return;
      }
      const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
      const messaging = getMessaging(getOrInitFirebaseApp());
      const token = await getToken(messaging, {
        vapidKey: getFirebaseVapidKey(),
        serviceWorkerRegistration: registration,
      });
      if (!token) {
        setStatusMessage("No FCM token returned.");
        return;
      }
      setFcmToken(token);
      await api.post("/notifications/device-token", { token, deviceType: "web" });
      setStatusMessage("Token registered for this JWT user.");
      await loadInbox();
      await loadUnread();
    } catch (error) {
      setStatusMessage(getApiErrorMessage(error) || "Failed to register for push");
    } finally {
      setIsBusy(false);
    }
  };

  const handleUnregister = async () => {
    if (!fcmToken.trim()) {
      setStatusMessage("Enable push first.");
      return;
    }
    setIsBusy(true);
    setStatusMessage("");
    try {
      await api.post("/notifications/device-token/remove", { token: fcmToken.trim() });
      setStatusMessage("Token removed.");
    } catch (error) {
      setStatusMessage(getApiErrorMessage(error) || "Failed to remove token");
    } finally {
      setIsBusy(false);
    }
  };

  const handleSendNotification = async () => {
    setIsBusy(true);
    setStatusMessage("");
    try {
      await api.post("/notifications/send", {
        userId: targetUserId.trim(),
        title: sendTitle.trim(),
        message: sendBody.trim(),
        type: sendType.trim(),
      });
      setStatusMessage("Sent — check recipient inbox and device.");
      await loadInbox();
      await loadUnread();
    } catch (error) {
      setStatusMessage(getApiErrorMessage(error) || "Send failed");
    } finally {
      setIsBusy(false);
    }
  };

  const handleUseMyUserId = () => {
    const id = getUserIdFromAccessToken();
    if (!id) {
      setStatusMessage("Save a JWT first (could not read userId).");
      return;
    }
    setTargetUserId(id);
    setStatusMessage("");
  };

  return (
    <section aria-label="Push notification test" className="space-y-6">
      <PushNotificationsBrowserCard
        configOk={configOk}
        supported={supported}
        statusMessage={statusMessage}
        lastForegroundPayload={lastForegroundPayload}
        fcmToken={fcmToken}
        isBusy={isBusy}
        onEnablePush={handleEnablePush}
        onUnregister={handleUnregister}
        onRefreshInbox={() => {
          void loadInbox();
          void loadUnread();
        }}
      />
      <PushNotificationInbox
        notifications={notifications}
        pagination={pagination}
        unreadCount={unreadCount}
      />
      <PushNotificationSendForm
        targetUserId={targetUserId}
        onTargetUserIdChange={setTargetUserId}
        title={sendTitle}
        onTitleChange={setSendTitle}
        body={sendBody}
        onBodyChange={setSendBody}
        type={sendType}
        onTypeChange={setSendType}
        onSend={handleSendNotification}
        onUseMyUserId={handleUseMyUserId}
        isBusy={isBusy}
      />
    </section>
  );
};

export default PushNotifications;
