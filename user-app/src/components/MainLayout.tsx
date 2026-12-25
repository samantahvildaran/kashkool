import { useEffect, type JSX } from "react";
import BottomNavigation from "./BottomNavigation";
import { HeaderLine } from "./icons";
import useSettings from "../hooks/useSettings";

interface MainLayoutProps {
  children: React.ReactNode;
  title?: string;
  icon?: JSX.Element;
  link?: string | null;
}

const   MainLayout: React.FC<MainLayoutProps> = ({
  children,
  title = "",
  icon,
  link,
}) => {
  const { settings, loading } = useSettings();
  useEffect(() => {
    if (!loading) {
      document.title = settings?.panel_name || "طلای کشکول";

      const favicon = document.querySelector("link[rel='icon']");
      if (favicon) {
        favicon.setAttribute("href", settings?.logo_link || "/favicon.ico");
      }
    }
  }, [settings, loading]);
  return (
    <div className="min-h-screen flex flex-col bg-[#fdfdfd]">
      {title ? (
        <header
          className={`${
            link !== undefined ? "" : "py-4"
          } sticky top-0 bg-white z-20 px-6 lg:px-14 flex flex-col items-center container mx-auto`}
        >
          <div className="flex items-center justify-between w-full 2xl:px-8 mb-2 gap-2">
            {icon}
            <h1 className="text-lg text-center font-bold text-gray-800">
              {link !== undefined ? (
                <img className="w-24 h-24" src={link || ""} alt="" />
              ) : (
                title
              )}
            </h1>
            <div className="mx-2"></div>
          </div>
          <HeaderLine />
        </header>
      ) : (
        ""
      )}
      <main className="pb-16">{children}</main>
      <BottomNavigation />
    </div>
  );
};

export default MainLayout;
