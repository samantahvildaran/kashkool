/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-ignore
import { useState, useEffect, JSX } from "react";
import { NavLink, useLocation } from "react-router";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  DashboardIcon,
  SettingsIcon,
  CustomerClubIcon,
  RolesIcon,
  SellersIcon,
  DiscountsIcon,
  CustomersIcon,
  OrdersIcon,
  ProductsIcon,
  WagesIcon,
  TodayPriceIcon,
  CategoriesIcon,
  StoreIcon,
} from "../ui/icons";
import { useSidebar } from "../../contexts/SidebarContext";
import { IMenuItem } from "../../utils/types/common.types";
import axiosInstance from "../../services/api/axiosConfig";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import useSettings from "../../hooks/useSettings";

export interface SidebarProps {
  isOpen: boolean;
  isPinned: boolean;
  toggleSidebar: () => void;
  togglePin: () => void;
}

const iconMapping: Record<string, JSX.Element> = {
  داشبورد: <DashboardIcon />,
  "مظنه ها": <TodayPriceIcon />,
  "سال مالی": <SettingsIcon />,
  "دسته بندی ها": <CategoriesIcon />,
  فروشندگان: <SellersIcon />,
  "کمپین ها": <CustomerClubIcon />,
  "سطح دسترسی": <RolesIcon />,
  مشتریان: <CustomersIcon />,
  "اجرت ها": <WagesIcon />,
  "تخفیف ها": <DiscountsIcon />,
  محصولات: <ProductsIcon />,
  سفارشات: <OrdersIcon />,
  گاوصندوق: <StoreIcon />,
  "خرید و فروش": <StoreIcon />,
};

// Mapping for keyboard shortcuts
const shortcutMapping: Record<string, string> = {
  "/spot-prices": "F1",
  "/store/buy": "F2",
  "/store/sell": "F3",
  "/store/sell-back": "F4",
  "/inventories/increase": "F5",
  "/inventories/entry": "F6",
  "/customers": "F8",
  "/customers/create": "F9",
  "/orders/today": "F10",
  "/orders": "F11",
  "/": "F12",
};

const convertApiDataToMenuItems = (apiData: any): IMenuItem[] => {
  if (!apiData || !apiData.children) return [];

  return apiData.children.map((item: any) => {
    const menuItem: IMenuItem = {
      title: item?.display_name,
      unviewed_count: item.unviewed_count,
      icon: iconMapping[item?.display_name] || <SettingsIcon />,
      path:
        item?.children && item?.children.length > 0
          ? undefined
          : `/${item?.uri}`,
    };

    if (item?.children && item?.children.length > 0) {
      menuItem.children = item?.children.map((child: any) => ({
        title: child.display_name,
        unviewed_count: child.unviewed_count,
        path: child.display_name.trim().startsWith("ایجاد")
          ? `/${child.uri}` + "/create"
          : `/${child.uri}`,
      }));
    }

    if (item.display_name === "داشبورد") {
      menuItem.path = "/";
    }
    return menuItem;
  });
};

const Sidebar = () => {
  const { isOpen, toggleSidebar } = useSidebar();
  const location = useLocation();
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>({});
  const [isPinned, setIsPinned] = useState<boolean>(() => {
    return localStorage.getItem("sidebar-pinned") === "true";
  });
  const [hovered, setHovered] = useState(false);
  const [menuItems, setMenuItems] = useState<IMenuItem[]>([]);
  const [userToggledSubmenus, setUserToggledSubmenus] = useState<
    Record<string, boolean>
  >({});
  const { settings } = useSettings();

  const [isMobile, setIsMobile] = useState(false);

  // بررسی سایز صفحه و تعیین موبایل بودن
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024); // breakpoint lg در tailwind
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isCollapsed = isMobile ? false : !isPinned && !hovered;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axiosInstance.get(API_ENDPOINTS.MENU_ROUTES);
        const convertedMenuItems = convertApiDataToMenuItems(
          response.data?.data[0]
        );
        setMenuItems(convertedMenuItems);
      } catch (error) {
        console.error("Error fetching menu:", error);
      }
    };

    fetchData(); // بار اول

    const interval = setInterval(() => {
      fetchData(); // هر بار
    }, 20 * 60 * 1000); // هر 20 دقیقه

    return () => clearInterval(interval); // جلوگیری از memory leak
  }, []);

  useEffect(() => {
    const newOpenSubmenus: Record<string, boolean> = {};
    menuItems.forEach((item) => {
      if (item.children) {
        const isActiveParent = item.children.some(
          (child) =>
            location.pathname === child.path ||
            (child.path && location.pathname.startsWith(child.path + "/"))
        );
        if (isActiveParent) {
          newOpenSubmenus[item.title] = true;
        }
      }
    });

    setOpenSubmenus(() => ({
      ...newOpenSubmenus,
      ...Object.fromEntries(
        Object.entries(userToggledSubmenus).filter(
          ([key]) => !(key in newOpenSubmenus)
        )
      ),
    }));
  }, [location.pathname, menuItems, userToggledSubmenus]);

  const toggleSubmenu = (title: string) => {
    setOpenSubmenus((prev) => {
      const newState = {
        ...prev,
        [title]: !prev[title],
      };
      setUserToggledSubmenus((prevUserToggled) => ({
        ...prevUserToggled,
        [title]: newState[title],
      }));
      return newState;
    });
  };

  const togglePin = () => {
    const newPinned = !isPinned;
    setIsPinned(newPinned);
    localStorage.setItem("sidebar-pinned", newPinned.toString());
  };

  const isMenuItemActive = (item: IMenuItem) => {
    if (item.path) {
      return location.pathname === item.path;
    }
    if (item.children) {
      return item.children.some(
        (child) =>
          location.pathname === child.path ||
          (child.path && location.pathname.startsWith(child.path + "/"))
      );
    }
    return false;
  };

  const getShortcut = (path: string | undefined) => {
    return path ? shortcutMapping[path] : undefined;
  };

  return (
    <>
      {/* دسکتاپ */}
      <div
        className={`h-screen overflow-auto bg-[#fff] shadow-md transition-all duration-300 ease-in-out hidden lg:block sticky top-0 hide-scrollbar ${
          isCollapsed ? "w-20" : "w-60 min-w-60"
        }`}
        onMouseEnter={() => !isPinned && setHovered(true)}
        onMouseLeave={() => !isPinned && setHovered(false)}
      >
        <div
          className={`flex items-center ${
            !isCollapsed ? "justify-between" : "justify-center"
          } p-4 border-b border-gray-700`}
        >
          {!isCollapsed && (
            <>
              <img src={settings.logo_link} className="w-6" alt="" />
              <div className=" font-bold text-black">
                {/* {settings?.panel_name} */}
                سامانه فروش
              </div>
            </>
          )}
          <label className="relative cursor-pointer w-6 h-6">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={togglePin}
              className="opacity-0 absolute w-0 h-0"
            />
            <span className="absolute top-0 left-0 w-5 h-5 border-2 border-gray-500 rounded-full flex items-center justify-center">
              {isPinned && (
                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full"></span>
              )}
            </span>
          </label>
        </div>

        <nav className="p-2">
          {menuItems.map((item) => (
            <div key={item.title} className="mb-1 border-b border-[#eee]">
              {item.path ? (
                <NavLink
                  to={item.path}
                  className={({ isActive }) => `
                    flex items-center p-3 rounded-lg transition-colors relative
                    ${
                      isActive
                        ? item?.title == "خرید و فروش"
                          ? "bg-[#901f6e] !text-white"
                          : " bg-[#dbbd86] !text-white"
                        : "text-[#2F2B3DE5] hover:bg-[#dbbd86] "
                    }
                    ${isCollapsed ? "justify-center" : "justify-between"}
                  `}
                >
                  <div className="flex items-center">
                    <span className="text-lg">{item.icon}</span>
                    {!isCollapsed && (
                      <span className="mr-2 text-sm font-extrabold">
                        {item.title}
                      </span>
                    )}
                  </div>
                  {!isCollapsed && getShortcut(item.path) && (
                    <span className="text-xs text-gray-400 opacity-60">
                      {getShortcut(item.path)}
                    </span>
                  )}
                </NavLink>
              ) : (
                <div>
                  <button
                    onClick={() => toggleSubmenu(item.title)}
                    className={`w-full flex items-center p-3 rounded-lg transition-colors font-extrabold ${
                      isMenuItemActive(item)
                        ? "bg-[#dbbd86] text-white"
                        : "text-[#2F2B3DE5] hover:bg-[#dbbd86] "
                    } ${isCollapsed ? "justify-center" : "justify-between"}`}
                  >
                    <div className="flex items-center">
                      <span className="text-lg">{item.icon}</span>
                      {!isCollapsed && (
                        <span className="mr-2 text-sm">{item.title}</span>
                      )}
                    </div>
                    {!isCollapsed && (
                      <span className="text-xs">
                        {openSubmenus[item.title] ? (
                          <ArrowUpIcon />
                        ) : (
                          <ArrowDownIcon />
                        )}
                      </span>
                    )}
                  </button>

                  <div
                    className={`transition-all duration-300 overflow-hidden ${
                      !isCollapsed && openSubmenus[item.title]
                        ? "max-h-960 opacity-100"
                        : "max-h-0 opacity-0"
                    }`}
                  >
                    {!isCollapsed && item.children && (
                      <div className=" mt-1 space-y-1">
                        {item.children.map((child) => (
                          <NavLink
                            key={child.title}
                            to={child.path || "#"}
                            className={({ isActive }) => `
                              flex items-center justify-between p-2 text-sm rounded-lg transition-colors px-5 relative
                              ${
                                isActive
                                  ? "bg-gradient-to-r bg-[#e8e8e8] text-[#51504f] font-medium shadow-sm"
                                  : "text-[#2F2B3DE5] hover:bg-[#dbbd86]"
                              }
                            `}
                            end
                          >
                            <div className="flex items-center gap-x-2">
                              {child.unviewed_count > 0 && (
                                <div className="size-5 max-md:size-4 max-md:font-medium rounded-full bg-red-500 flex items-center justify-center text-white font-bold text-xs">
                                  {child.unviewed_count}
                                </div>
                              )}
                              <span>{child.title}</span>
                            </div>
                            {getShortcut(child.path) && (
                              <span className="text-xs text-gray-400 opacity-60">
                                {getShortcut(child.path)}
                              </span>
                            )}
                          </NavLink>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>
      </div>

      {/* موبایل */}
      <div
        className={`whitespace-nowrap hide-scrollbar h-screen overflow-auto bg-[#fff] shadow-md transition-all duration-300 fixed z-[1000] ease-in-out block lg:hidden ${
          isOpen ? "w-64" : "w-0 overflow-hidden"
        }`}
      >
        <div className="p-4 border-b border-gray-700 flex items-center justify-between">
          <div className="font-bold text-black">سامانه فروش</div>
          <button
            className="text-2xl"
            onClick={toggleSidebar}
            aria-label="بستن منو"
          >
            ×
          </button>
        </div>

        <nav className="p-2">
          {menuItems.map((item) => (
            <div key={item.title} className="mb-1 border-b border-[#eee]">
              {item.path ? (
                <NavLink
                  to={item.path}
                  className={({ isActive }) => `
                    flex items-center p-3 rounded-lg transition-colors
                    ${
                      isActive
                        ? item?.title == "خرید و فروش"
                          ? "bg-[#901f6e] !text-white"
                          : " bg-[#dbbd86] !text-white"
                        : "text-[#2F2B3DE5] hover:bg-[#dbbd86]"
                    }
                    justify-between
                  `}
                  onClick={toggleSidebar}
                >
                  <div className="flex items-center">
                    <span className="text-lg">{item.icon}</span>
                    <span className="mr-2 text-sm font-extrabold">
                      {item.title}
                    </span>
                  </div>
                  {getShortcut(item.path) && (
                    <span className="text-xs text-gray-400 opacity-60">
                      {getShortcut(item.path)}
                    </span>
                  )}
                </NavLink>
              ) : (
                <div>
                  <button
                    onClick={() => toggleSubmenu(item.title)}
                    className={`w-full flex items-center p-3 rounded-lg transition-colors font-extrabold ${
                      isMenuItemActive(item)
                        ? "bg-[#dbbd86] text-white"
                        : "text-[#2F2B3DE5] hover:bg-[#dbbd86]"
                    } justify-between`}
                  >
                    <div className="flex items-center">
                      <span className="text-lg">{item.icon}</span>
                      <span className="mr-2 text-sm">{item.title}</span>
                    </div>
                    <span className="text-xs">
                      {openSubmenus[item.title] ? (
                        <ArrowUpIcon />
                      ) : (
                        <ArrowDownIcon />
                      )}
                    </span>
                  </button>

                  <div
                    className={`transition-all duration-300 overflow-hidden ${
                      openSubmenus[item.title]
                        ? "max-h-960 opacity-100"
                        : "max-h-0 opacity-0"
                    }`}
                  >
                    {item.children && (
                      <div className="mr-6 mt-1 space-y-1">
                        {item.children.map((child) => (
                          <NavLink
                            key={child.title}
                            to={child.path || "#"}
                            className={({ isActive }) => `
                              flex items-center justify-between p-2 text-sm rounded-lg transition-colors
                              ${
                                isActive
                                  ? "bg-gradient-to-r bg-[#e8e8e8] text-[#51504f] font-medium"
                                  : "text-[#2F2B3DE5] hover:bg-[#dbbd86]"
                              }
                            `}
                            end
                            onClick={toggleSidebar}
                          >
                            <div className="flex items-center gap-x-2">
                              {child.unviewed_count > 0 && (
                                <div className="size-5 max-md:size-4 max-md:font-medium rounded-full bg-red-500 flex items-center justify-center text-white font-bold text-[10px]">
                                  {child.unviewed_count}
                                </div>
                              )}
                              <span>{child.title}</span>
                            </div>{" "}
                            {getShortcut(child.path) && (
                              <span className="text-xs text-gray-400 opacity-60">
                                {getShortcut(child.path)}
                              </span>
                            )}
                          </NavLink>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>
      </div>
    </>
  );
};

export default Sidebar;
