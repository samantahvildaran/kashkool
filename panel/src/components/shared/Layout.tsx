import { ReactNode } from "react";
import { SidebarProvider } from "../../contexts/SidebarContext";
import Sidebar from "./Sidebar";
import Header from "./Header";
import HeadPrices from "./HeadPrices";
import CheckPriceForm from "../dashboard/CheckPriceForm";

interface LayoutProps {
  children: ReactNode;
  className?: string;
  hideTable?: boolean;
  fetchDashboardData?: () => void;
  lastMeltedPrice?: string;
  lastSilverPrice?: string;
}

const Layout = ({
  children,
  className = "",
  hideTable,
  fetchDashboardData = () => {},
  lastMeltedPrice,
  lastSilverPrice,
}: LayoutProps) => {
  return (
    <SidebarProvider>
      <div className={`flex w-full items-start ${className}`}>
        <Sidebar />
        <div className="container mx-auto overflow-auto hide-scrollbar">
          <Header />
          {!hideTable && (
            <div className="px-6 pt-4">
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-4">
                <CheckPriceForm
                  fetchDashboardData={fetchDashboardData}
                  lastMeltedPrice={lastMeltedPrice}
                  lastSilverPrice={lastSilverPrice}
                />
                <HeadPrices />
              </div>
            </div>
          )}
          <div className="p-6">{children}</div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Layout;
