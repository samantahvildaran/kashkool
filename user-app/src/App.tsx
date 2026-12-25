import { useEffect, useState } from "react";
import AppRoutes from "./routes/AppRoutes";
import PWAInstallModal from "./components/InstallApplicationModal";
import { useOfflineError } from "./hooks/useOfflineError";
// import { toast } from "react-toastify";
import useSettings from "./hooks/useSettings";

function App() {
  const [showInstallModal, setShowInstallModal] = useState(false);

  useOfflineError();

  // Check if app is already installed as PWA
  const isPWAInstalled = () => {
    // Check if running in standalone mode (Android Chrome, iOS Safari)
    const isStandalone = window.matchMedia(
      "(display-mode: standalone)"
    ).matches;
    // Check iOS standalone mode
    const isIOSStandalone = (window.navigator as any).standalone === true;
    // Check if it's running as TWA (Trusted Web Activity) on Android
    const isTWA = document.referrer.includes("android-app://");

    return isStandalone || isIOSStandalone || isTWA;
  };

  useEffect(() => {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

    // Only show modal on mobile devices and if PWA is not already installed
    if (isMobile && !isPWAInstalled()) {
      // Check if user has dismissed this modal before
      const hasSeenInstallPrompt = localStorage.getItem(
        "pwa-install-prompt-seen"
      );

      if (!hasSeenInstallPrompt) {
        setTimeout(() => {
          setShowInstallModal(true);
        }, 3000); // Show after 3 seconds
      }
    }
  }, []);

  // useEffect(() => {
  //   if (!window.location.href.startsWith("https")) {
  //     toast.error(
  //       <span>
  //         استفاده از HTTPS امنیت اطلاعات شما را تضمین می‌کند، لطفاً آدرس را
  //         بررسی کنید و دوباره تلاش کنید.
  //         <a
  //           className="text-sky-500"
  //           href="https://kashkolgold.com"
  //           target="_blank"
  //           rel="noopener noreferrer"
  //         >
  //           رفتن به نسخه امن سایت
  //         </a>
  //       </span>
  //     );
  //   }
  // }, []);

  const { settings } = useSettings();
  useEffect(() => {
    document
      .querySelector('link[rel="icon"]')
      ?.setAttribute(
        "href",
        settings?.logo_link ? settings?.logo_link : "/images/logo.png"
      );
  }, [settings]);

  const handleInstallModalClose = (dontShowAgain: boolean = false) => {
    setShowInstallModal(false);

    if (dontShowAgain) {
      localStorage.setItem("pwa-install-prompt-seen", "true");
    }
  };

  return (
    <>
      <PWAInstallModal
        isOpen={showInstallModal}
        onClose={handleInstallModalClose}
      />
      <AppRoutes />
    </>
  );
}

export default App;
