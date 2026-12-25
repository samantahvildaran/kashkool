import { useState, useRef, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faSignOutAlt,
  faBars,
} from "@fortawesome/free-solid-svg-icons";
import { useSidebar } from "../../contexts/SidebarContext";
import useUser from "../../hooks/useUser";
import useSettings from "../../hooks/useSettings";
import Modal from "../ui/elements/Modal";
import moment from "jalali-moment";
import GoldPrice from "./GoldPrice";

type MenuItem = {
  id: string;
  icon: typeof faUser;
  text: string;
  dividerBefore?: boolean;
  isExit?: boolean;
};

const Header = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { user, logout } = useUser();
  const { settings, loading } = useSettings();
  const [currentTime, setCurrentTime] = useState(
    moment().locale("fa").format("dddd jD jMMMM - HH:mm")
  );
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(moment().locale("fa").format("dddd jD jMMMM - HH:mm"));
    }, 60000);

    return () => clearInterval(timer);
  }, []);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { toggleSidebar } = useSidebar();

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target as Node)
    ) {
      setDropdownOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const menuItems: MenuItem[] = [
    {
      id: "logout",
      icon: faSignOutAlt,
      text: "خروج از پنل",
      dividerBefore: false,
      isExit: true,
    },
  ];

  useEffect(() => {
    if (!loading) {
      document.title = settings?.panel_name || "مدیریت فروش طلای کشکول";

      const favicon = document.querySelector("link[rel='icon']");
      if (favicon) {
        favicon.setAttribute("href", settings.logo_link || "/favicon.ico");
      }
    }
  }, [settings, loading]);


  return (
    <div className="p-4">
      <header className="w-full bg-white shadow rounded-lg">
        <div className="container mx-auto px-4 py-3">
          <nav className="flex items-center justify-between">
            <button
              onClick={toggleSidebar}
              className="lg:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100"
            >
              <FontAwesomeIcon icon={faBars} className="text-lg" />
            </button>

            <div className="flex items-center gap-x-12 max-md:gap-x-7">
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={toggleDropdown}
                  className="flex items-center focus:outline-none"
                >
                  <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                    <FontAwesomeIcon
                      icon={faUser}
                      className="text-gray-700 text-xl"
                    />
                  </div>
                  <div className="mr-2 hidden md:block text-right"></div>
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 mt-3 w-56 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                    <div className="px-4 py-3">
                      <p className="font-medium">{user?.full_name}</p>
                      <p className="text-sm text-gray-500">
                        {user?.roles[0]?.display_name}
                      </p>
                    </div>
                    <hr className="my-1 border-gray-200" />

                    <ul className="py-1">
                      {menuItems.map((item) => (
                        <li key={item.id}>
                          {item.dividerBefore && (
                            <hr className="my-1 border-gray-200" />
                          )}
                          <a
                            href="#"
                            onClick={() => {
                              if (item?.isExit) {
                                setIsModalOpen(true);
                              }
                            }}
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                          >
                            <FontAwesomeIcon
                              icon={item.icon}
                              className="ml-2"
                            />
                            {item.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <GoldPrice />
            </div>
            <div className="flex items-center gap-4">{currentTime}</div>
          </nav>
        </div>
      </header>
      <Modal
        width="400px"
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <div className="flex flex-col justify-center items-center h-full p-4">
          <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4 text-center">
            <h3 className="text-xl font-bold leading-6 text-gray-900">
              خروج از پنل
            </h3>
            <div className="mt-2">
              <p className="text-sm text-gray-500">
                آیا میخواهید از پنل کاربری خارج شوید؟
              </p>
            </div>
          </div>
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse justify-center gap-4">
            <button
              type="button"
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-5 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none sm:w-auto sm:text-sm"
              onClick={logout}
            >
              خروج
            </button>
            <button
              type="button"
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-5 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:w-auto sm:text-sm"
              onClick={() => setIsModalOpen(false)}
            >
              انصراف
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Header;
