/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { CartIcon, HomeIcon, ProfileIcon, OrderIcon, SellCartIcon } from "./icons";

interface NavItem {
  path: string;
  label: string;
  icon: (isActive: boolean, badgeCount?: number) => React.ReactNode;
  matchStrategy?: "exact" | "startsWith";
  showBadge?: boolean;
}

const BottomNavigation: React.FC = () => {
  const location = useLocation();
  const [cartCount, setCartCount] = useState(0);
  const [sellCartCount, setSellCartCount] = useState(0);

  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    const sellCart = localStorage.getItem("sellCart");
    if (savedCart) {
      const cartItems = JSON.parse(savedCart);
      setCartCount(
        cartItems.reduce((total: number, item: any) => total + item.quantity, 0)
      );
    }
    if (sellCart) {
      const sellCartItems = JSON.parse(sellCart);
      setSellCartCount(
        sellCartItems.reduce(
          (total: number, item: any) => total + item.quantity,
          0
        )
      );
    }
  }, [location]);

  const navItems: NavItem[] = [
    {
      path: "/",
      label: "خانه",
      icon: (isActive) => <HomeIcon isActive={isActive} />,
      matchStrategy: "exact",
    },
    {
      path: "/profile",
      label: "پروفایل من",
      icon: (isActive) => <ProfileIcon isActive={isActive} />,
      matchStrategy: "startsWith",
    },
    {
      path: "/cart",
      label: "سبد خرید",
      icon: (isActive, badgeCount) => (
        <CartIcon isActive={isActive} badgeCount={badgeCount} />
      ),
      matchStrategy: "exact",
      showBadge: true,
    },
    {
      path: "/sell-cart",
      label: "سبد فروش",
      icon: (isActive, badgeCount) => (
        <SellCartIcon isActive={isActive} badgeCount={badgeCount} />
      ),
      matchStrategy: "exact",
      showBadge: true,
    },
    {
      path: "/orders",
      label: "سفارش من",
      icon: (isActive) => <OrderIcon isActive={isActive} />,
      matchStrategy: "startsWith",
    },
  ];

  const isActive = (item: NavItem) => {
    if (item.matchStrategy === "startsWith") {
      return location.pathname.startsWith(item.path);
    }
    return location.pathname === item.path;
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="container mx-auto flex justify-around items-center py-3 px-4 ">
        {navItems.map((item) => {
          const active = isActive(item);

          // مشخص‌کردن badgeCount براساس مسیر
          let badgeCount: number | undefined = undefined;
          if (item.showBadge) {
            if (item.path === "/cart") {
              badgeCount = cartCount;
            } else if (item.path === "/sell-cart") {
              badgeCount = sellCartCount;
            }
          }

          return (
            <Link to={item.path} key={item.path}>
              <div className="relative flex flex-col items-center justify-center">
                <div className="mb-2">{item.icon(active, badgeCount)}</div>
                <span
                  className={`text-xs font-semibold ${
                    active ? "text-[#051061]" : "text-gray-500"
                  }`}
                >
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNavigation;
