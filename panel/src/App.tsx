/* eslint-disable @typescript-eslint/no-explicit-any */
import { useNavigate } from "react-router"  ;
import AppRoutes from "./routes/AppRoutes";
import { useEffect } from "react";
import StockAlert from "./components/ui/StockAlert";
import { toast } from "react-toastify";
import useSettings from "./hooks/useSettings";

function App() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyPress = (e: { key: any; preventDefault: () => void }) => {
      switch (e.key) {
        case "F1":
          e.preventDefault();
          navigate("/spot-prices");
          break;
        case "F2":
          e.preventDefault();
          navigate("/store/buy");
          break;
        case "F3":
          e.preventDefault();
          navigate("/store/sell");
          break;
        case "F4":
          e.preventDefault();
          navigate("/store/sell-back");
          break;
        case "F5":
          e.preventDefault();
          navigate("/warehouse/transfer-to-inventory");
          break;
        case "F6":
          e.preventDefault();
          navigate("/inventories/entry");
          break;
        case "F8":
          e.preventDefault();
          navigate("/customers");
          break;
        case "F9":
          e.preventDefault();
          navigate("/customers/create");
          break;
        case "F10":
          e.preventDefault();
          navigate("/orders/today");
          break;
        case "F11":
          e.preventDefault();
          navigate("/orders");
          break;
        case "F12":
          e.preventDefault();
          navigate("/");
          break;
        default:
          break;
      }
    };
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [navigate]);

  useEffect(() => {
    if (!window.location.href.startsWith("https")) {
      toast.error(
        <span>
          استفاده از HTTPS امنیت اطلاعات شما را تضمین می‌کند لطفاً آدرس را بررسی
          کنید و دوباره تلاش کنید.
          <a className="text-sky-500" href="https://panel.kashkolgold.com">
            رفتن به نسخه امن سایت
          </a>
        </span>
      );
    }
  }, []);
  
  const { settings } = useSettings();

  useEffect(() => {
    document
      .querySelector('link[rel="icon"]')
      ?.setAttribute(
        "href",
        settings.logo_link ? settings.logo_link : "/images/logo.png"
      );
  }, [settings]);
  return (
    <>
      <StockAlert />
      <AppRoutes />
    </>
  );
}

export default App;
