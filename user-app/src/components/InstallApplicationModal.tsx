import React, { useState, useEffect } from "react";
import { X, Smartphone, Download, Home, Share } from "lucide-react";
import Modal from "./ui/elements/Modal";

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: (dontShowAgain?: boolean) => void;
}

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);

  useEffect(() => {
    // Detect device type
    const userAgent = navigator.userAgent;
    const iOS = /iPad|iPhone|iPod/.test(userAgent);
    const android = /Android/.test(userAgent);

    setIsIOS(iOS);
    setIsAndroid(android);

    // Listen for the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: BeforeInstallPromptEvent) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt as EventListener
    );

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt as EventListener
      );
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;

      if (outcome === "accepted") {
        onClose(true);
      }

      setDeferredPrompt(null);
    }
  };

  const getInstallInstructions = () => {
    if (isIOS) {
      return {
        icon: <Share className="w-5 h-5 text-gray-500" />,
        steps: [
          "روی آیکون اشتراک‌گذاری کلیک کنید",
          'گزینه "Add to Home Screen" را انتخاب کنید',
          'روی "Add" کلیک کنید',
        ],
      };
    } else if (isAndroid) {
      return {
        icon: <Home className="w-5 h-5 text-gray-500" />,
        steps: [
          "منوی مرورگر (⋮) را باز کنید",
          'گزینه "Add to Home screen" را انتخاب کنید',
          "نام اپلیکیشن را تأیید کنید",
        ],
      };
    } else {
      return {
        icon: <Download className="w-5 h-5 text-gray-500" />,
        steps: [
          'از منوی مرورگر "نصب اپلیکیشن" را انتخاب کنید',
          "مراحل نصب را دنبال کنید",
        ],
      };
    }
  };

  const instructions = getInstallInstructions();

  return (
    <Modal width="350px" isOpen={isOpen} onClose={() => onClose()}>
      {/* Header */}
      <div className="relative bg-grad-gold  text-black p-6 rounded-t-lg">
        <button
          onClick={() => onClose()}
          className="absolute top-4 right-4 p-1 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center justify-center mb-3 text-white">
          <div className="bg-white/20 p-3 rounded-full">
            <Smartphone className="w-8 h-8" />
          </div>
        </div>

        <h3 className="text-xl text-white font-bold text-center mb-2">
          نصب اپلیکیشن
        </h3>
        <p className="text-center text-blue-100 text-sm">
          برای دسترسی سریع‌تر و بهتر
        </p>
      </div>

      {/* Content */}
      <div className="p-6 bg-white">
        {/* Install Instructions */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            {instructions.icon}
            <h4 className="font-semibold text-gray-800">راهنمای نصب:</h4>
          </div>

          <ol className="space-y-2">
            {instructions.steps.map((step, index) => (
              <li
                key={index}
                className="flex items-start gap-3 text-sm text-gray-600"
              >
                <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          {
            <button
              onClick={handleInstallClick}
              className="w-full bg-gradient-to-r bg-grad-gold text-white py-3 px-4 rounded-lg font-semibold text-sm hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              نصب اپلیکیشن
            </button>
          }

          <div className="flex gap-2">
            <button
              onClick={() => onClose(false)}
              className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg text-sm hover:bg-gray-200 transition-colors"
            >
              بعداً
            </button>
            <button
              onClick={() => onClose(true)}
              className="flex-1 bg-red-50 text-red-600 py-2 px-4 rounded-lg text-sm hover:bg-red-100 transition-colors"
            >
              دیگر نشان نده
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default PWAInstallModal;
