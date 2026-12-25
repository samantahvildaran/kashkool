import { Link } from "react-router";
import {
  AboutIcon,
  BuyIcon,
  ExitIcon,
  HeadProfileIcon,
  LocationIcon,
  SellIcon,
  SupportIcon,
} from "../../components/icons";
import MainLayout from "../../components/MainLayout";
import { MenuItem } from "../../components/profile/MenuItem";
import { useEffect, useState } from "react";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import axiosInstance from "../../services/api/axiosConfig";
import type {
  Profile,
  ProfileResponseType,
} from "../../utils/types/common.types";
import Modal from "../../components/ui/elements/Modal";
import { toast } from "react-toastify";
import HomeInventory from "../../components/home/HomeInventory.tsx";

function ProfilePage() {
  const [profile, setProfile] = useState<Profile>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const fetchProfile = async () => {
    try {
      const response = await axiosInstance.get<ProfileResponseType>(
        `${API_ENDPOINTS.PROFILE}`
      );
      setProfile(response?.data?.data);
      localStorage.setItem(
        "is_representative",
        // @ts-ignore
        profile?.is_representative ? "true" : "false"
      );
    } catch (err) {
      console.error("Error fetching profile", err);
    }
  };
  useEffect(() => {
    fetchProfile();
  }, []);

  const logoutHandler = async () => {
    localStorage?.removeItem("mobile");
    const logoutStatus = await (
      await axiosInstance.get(`${API_ENDPOINTS.LOGOUT}`)
    ).data;
    if (logoutStatus.success) {
      localStorage.removeItem("is_representative");
      localStorage.removeItem("cart");
      localStorage.removeItem("sellCart");
      toast.success("با موفقیت خارج شدید.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 1000);
    }
  };

  return (
    <MainLayout icon={<HeadProfileIcon />} title="پروفایل">
      <div className="p-4 space-y-6 container mx-auto">
        <Link
          to={"/profile/inventory"}
          className="bg-[#051061] text-white rounded-2xl shadow text-sm flex items-center relative justify-between"
        >
          <HomeInventory />
        </Link>

        <ul className="divide-y divide-gray-100 px-4">
          <MenuItem
            badge={true}
            to="/profile/edit"
            showPhoneNumber
            phoneNumber={profile?.mobile}
            text={profile?.full_name || "-"}
            activated_at={profile?.activated_at || null}
          />
          <MenuItem
            icon={<BuyIcon />}
            to="/profile/buy-list"
            text="لیست خرید ها"
          />
          <MenuItem
            icon={<SellIcon />}
            to="/profile/sell-list"
            text="لیست فروش ها"
          />
          <MenuItem
            icon={<AboutIcon />}
            to="/profile/about-us"
            text="درباره ی ما"
          />
          <MenuItem
            icon={<LocationIcon />}
            to="/profile/contact-us"
            text="ارتباط با ما"
          />
          <MenuItem
            icon={<SupportIcon />}
            to="/profile/support"
            text="پشتیبانی آنلاین"
          />
        </ul>

        <button
          onClick={() => {
            setIsModalOpen(true);
          }}
          className="w-full text-red-500 flex justify-center items-center bg-[#FFEBEF] rounded-xl p-4 gap-4 font-semibold text-[13px]"
        >
          <ExitIcon />
          خروج از حساب کاربری
        </button>
      </div>
      <Modal
        width="330px"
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
              onClick={logoutHandler}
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
    </MainLayout>
  );
}

export default ProfilePage;
