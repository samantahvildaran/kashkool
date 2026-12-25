import React, { useState, useEffect, useCallback } from "react";
import {
  BellRing,
  X,
  Check,
  Sparkles,
  Loader2,
} from "lucide-react";
import axiosInstance from "../services/api/axiosConfig";
import { API_ENDPOINTS } from "../services/api/apiEndpoints";

const PUBLIC_VAPID_KEY =
  "BMQtM0VNJi13ZqTwEO61GnTqwd9JwkJBUAGRGg2-LiyA4UgEkqb3w1daaEbuyCXEL0M44HaMZU9FyDhsl27cXxM";

interface NotificationState {
  permission: NotificationPermission;
  showPrompt: boolean;
  loading: boolean;
  error: string | null;
  success: boolean;
  subscribed: boolean;
}

// Helper function to convert VAPID key
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// Function to detect iOS devices
const isIOSDevice = (): boolean => {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
};

const NotificationPermission: React.FC = () => {
  const [state, setState] = useState<NotificationState>({
    permission: "default",
    showPrompt: false,
    loading: false,
    error: null,
    success: false,
    subscribed: false,
  });

  // Don't show on iOS devices
  if (isIOSDevice()) {
    return null;
  }

  // Check if user previously dismissed the prompt
  const userDismissedPrompt = localStorage.getItem("notification_prompt_dismissed") === "true";

  // Check if user is already subscribed
  const checkSubscriptionStatus = useCallback(async () => {
    try {
      if ("serviceWorker" in navigator) {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();

        setState((prev) => ({
          ...prev,
          subscribed: !!subscription,
          permission: Notification.permission,
        }));
      }
    } catch (error) {
      console.error("Error checking subscription status:", error);
    }
  }, []);

  // Initialize component
  useEffect(() => {
    checkSubscriptionStatus();
  }, [checkSubscriptionStatus]);

  // Show prompt only if permission is default, not subscribed, and user didn't dismiss before
  useEffect(() => {
    if (
      state.permission === "default" &&
      !state.subscribed &&
      !userDismissedPrompt
    ) {
      setState((prev) => ({ ...prev, showPrompt: true }));
    }
  }, [state.permission, state.subscribed, userDismissedPrompt]);

  // Register service worker
  const registerServiceWorker =
    useCallback(async (): Promise<ServiceWorkerRegistration> => {
      if (!("serviceWorker" in navigator)) {
        throw new Error("مرورگر شما از Service Worker پشتیبانی نمی‌کند");
      }

      try {
        // Try to get existing registration first
        let registration = await navigator.serviceWorker.getRegistration();

        if (!registration) {
          // Register new service worker if none exists
          registration = await navigator.serviceWorker.register("/sw.js");
          await navigator.serviceWorker.ready;
        }

        return registration;
      } catch (error) {
        throw new Error("خطا در ثبت Service Worker");
      }
    }, []);

  // Subscribe user to push notifications
  const subscribeUser = useCallback(async (): Promise<void> => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const registration = await registerServiceWorker();

      // Check if already subscribed
      const existingSubscription =
        await registration.pushManager.getSubscription();
      if (existingSubscription) {
        setState((prev) => ({
          ...prev,
          loading: false,
          subscribed: true,
          success: true,
          showPrompt: false,
        }));
        return;
      }

      // Create new subscription
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        //@ts-ignore
        applicationServerKey: urlBase64ToUint8Array(PUBLIC_VAPID_KEY),
      });

      // Send subscription to backend
      await axiosInstance.post(API_ENDPOINTS.SUBSCRIPTION, {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: btoa(
            String.fromCharCode(
              ...new Uint8Array(subscription.getKey("p256dh")!)
            )
          ),
          auth: btoa(
            String.fromCharCode(...new Uint8Array(subscription.getKey("auth")!))
          ),
        },
      });

      setState((prev) => ({
        ...prev,
        loading: false,
        subscribed: true,
        success: true,
        showPrompt: false,
      }));

      // Show success message for a few seconds
      setTimeout(() => {
        setState((prev) => ({ ...prev, success: false }));
      }, 3000);
    } catch (error) {
      console.error("خطا در ثبت اشتراک:", error);
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : "خطای نامشخص رخ داد",
      }));
    }
  }, [registerServiceWorker]);

  // Request notification permission
  const requestPermission = useCallback(async (): Promise<void> => {
    try {
      const result = await Notification.requestPermission();
      setState((prev) => ({ ...prev, permission: result }));

      if (result === "granted") {
        await subscribeUser();
      } else if (result === "denied") {
        setState((prev) => ({
          ...prev,
          error:
            "دسترسی به نوتیفیکیشن رد شد. می‌توانید از تنظیمات مرورگر آن را فعال کنید.",
          showPrompt: false,
        }));
      } else {
        setState((prev) => ({ ...prev, showPrompt: false }));
      }
    } catch (error) {
      console.error("خطا در درخواست مجوز:", error);
      setState((prev) => ({
        ...prev,
        error: "خطا در درخواست مجوز نوتیفیکیشن",
      }));
    }
  }, [subscribeUser]);

  // Close prompt and save dismissal in localStorage
  const closePrompt = useCallback(() => {
    setState((prev) => ({ ...prev, showPrompt: false, error: null }));
    localStorage.setItem("notification_prompt_dismissed", "true");
  }, []);

  // Don't show anything if already subscribed or permission denied
  if (state.subscribed || state.permission === "denied") {
    return null;
  }

  // Main notification prompt
  if (!state.showPrompt) return null;

  return (
    <div className="fixed bottom-4 right-4 z-999  animate-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200/50 backdrop-blur-sm max-w-sm mx-4">
        {/* Content */}
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-amber-400 to-amber-500 rounded-xl flex items-center justify-center">
                <BellRing className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-1">
                  اطلاع‌رسانی
                  <Sparkles className="w-4 h-4 text-amber-500" />
                </h3>
                <p className="text-xs text-gray-500">آخرین اخبار بازار طلا</p>
              </div>
            </div>
            <button
              onClick={closePrompt}
              className="w-7 h-7 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors duration-200"
              disabled={state.loading}
              aria-label="بستن اطلاع‌رسانی"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>

          <p className="text-sm text-gray-600 mb-4 leading-relaxed">
            از تغییرات و پیشنهادات جدید باخبر شوید.
          </p>

          {/* Buttons */}
          <div className="flex gap-2">
            <button
              onClick={requestPermission}
              disabled={state.loading}
              className="flex-1 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-white font-medium py-2.5 px-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {state.loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>در حال ثبت...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>فعال کردن</span>
                </>
              )}
            </button>
            <button
              onClick={closePrompt}
              disabled={state.loading}
              className="px-3 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 font-medium rounded-xl transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              بعداً
            </button>
          </div>

          {/* Privacy note */}
          <p className="text-xs text-gray-400 mt-3 text-center">
            🔒 قابل غیرفعال‌سازی از تنظیمات مرورگر
          </p>

          {/* Error message */}
          {state.error && (
            <p className="text-xs text-red-500 mt-2 text-center">{state.error}</p>
          )}

          {/* Success message */}
          {state.success && (
            <p className="text-xs text-green-600 mt-2 text-center">
              اشتراک با موفقیت فعال شد!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationPermission;
