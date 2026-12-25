import { useState, useEffect, useCallback } from "react";
import { API_BASE_URL } from "../utils/constants";

interface NotificationHook {
  permission: NotificationPermission;
  isSupported: boolean;
  isSubscribed: boolean;
  subscribe: () => Promise<boolean>;
  unsubscribe: () => Promise<boolean>;
  sendTestNotification: () => void;
}

export const useNotifications = (): NotificationHook => {
  const [permission, setPermission] =
    useState<NotificationPermission>("default");
  const [isSubscribed, setIsSubscribed] = useState(false);

  const isSupported =
    "Notification" in window &&
    "serviceWorker" in navigator &&
    "PushManager" in window;

  // Check subscription status
  const checkSubscription = useCallback(async () => {
    if (!isSupported) return false;

    try {
      const registration = await navigator.serviceWorker
        .ready;
      const subscription =
        await registration.pushManager.getSubscription();
      const subscribed = !!subscription;
      setIsSubscribed(subscribed);
      return subscribed;
    } catch (error) {
      console.error("Error checking subscription:", error);
      return false;
    }
  }, [isSupported]);

  // Subscribe to notifications
  const subscribe =
    useCallback(async (): Promise<boolean> => {
      if (!isSupported) return false;

      try {
        const permission =
          await Notification.requestPermission();
        setPermission(permission);

        if (permission !== "granted") return false;

        const registration = await navigator.serviceWorker
          .ready;
        const subscription =
          await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey:
              "BDG3x_Fe1iRS8iUuUhFfC1kwsKepaAwMg53EilBu-x9lpsAqzsdvaFbP3E4XJfsfE6sl6yulqsvjFkvLVxwcmKQ",
          });

        // Send to backend
        await fetch(
          `${API_BASE_URL}/v1/user/subscription`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              endpoint: subscription.endpoint,
              keys: {
                p256dh: btoa(
                  String.fromCharCode(
                    ...new Uint8Array(
                      subscription.getKey("p256dh")!
                    )
                  )
                ),
                auth: btoa(
                  String.fromCharCode(
                    ...new Uint8Array(
                      subscription.getKey("auth")!
                    )
                  )
                ),
              },
            }),
          }
        );

        setIsSubscribed(true);
        return true;
      } catch (error) {
        console.error("Error subscribing:", error);
        return false;
      }
    }, [isSupported]);

  // Unsubscribe from notifications
  const unsubscribe =
    useCallback(async (): Promise<boolean> => {
      if (!isSupported) return false;

      try {
        const registration = await navigator.serviceWorker
          .ready;
        const subscription =
          await registration.pushManager.getSubscription();

        if (subscription) {
          await subscription.unsubscribe();
          setIsSubscribed(false);
          return true;
        }
        return false;
      } catch (error) {
        console.error("Error unsubscribing:", error);
        return false;
      }
    }, [isSupported]);

  // Send test notification
  const sendTestNotification = useCallback(() => {
    if (permission === "granted") {
      new Notification("تست نوتیفیکیشن", {
        body: "این یک نوتیفیکیشن تستی است",
        icon: "/icon-192x192.png",
        tag: "test-notification",
      });
    }
  }, [permission]);

  // Initialize
  useEffect(() => {
    if (isSupported) {
      setPermission(Notification.permission);
      checkSubscription();
    }
  }, [isSupported, checkSubscription]);

  return {
    permission,
    isSupported,
    isSubscribed,
    subscribe,
    unsubscribe,
    sendTestNotification,
  };
};
