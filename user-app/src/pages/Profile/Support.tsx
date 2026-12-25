import { Link } from "react-router";
import MainLayout from "../../components/MainLayout";
import {
  ArrorLeft,
  LinkIcon,
  MessageIcon,
  PhoneIcon,
} from "../../components/icons";
import type { AboutData } from "../../utils/types/common.types";
import { useEffect, useState } from "react";
import axiosInstance from "../../services/api/axiosConfig";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";

function SupportPage() {
  const [aboutData, setAboutData] = useState<AboutData>();
  const fetchAboutData = async () => {
    try {
      const response = await axiosInstance.get<{
        data: AboutData;
      }>(`${API_ENDPOINTS.ABOUT}`);
      setAboutData(response.data.data);
    } catch (err) {
      console.error("Error fetching profile data:", err);
    }
  };
  useEffect(() => {
    fetchAboutData();
  }, []);
  return (
    <MainLayout
      icon={
        <Link className="rotate-180" to={"/profile"}>
          <ArrorLeft color="#1c1c1c" />
        </Link>
      }
      title="پشتیبانی آنلاین"
    >
      <div className="p-4 space-y-6 container mx-auto">
        <Link to={"/"} className="flex justify-between w-full items-center">
          <div className="flex items-center gap-2">
            <MessageIcon />
            <span className="font-bold">چت آنلاین</span>
          </div>
          <LinkIcon />
        </Link>
        <hr className="border-gray-300" />
        <a
          href={`tel:${aboutData?.phone_number}`}
          className="flex justify-between w-full items-center"
        >
          <div className="flex items-center gap-2">
            <PhoneIcon />
            <span className="font-bold">شماره پشتیبانی</span>
          </div>
          <div className="flex items-center gap-2">
            <span>{aboutData?.phone_number}</span>
            <button className="text-white bg-[#051061] px-4 py-2 rounded-lg text-sm">
              تماس مستقیم
            </button>
          </div>
        </a>
        <hr className="border-gray-300" />
      </div>
    </MainLayout>
  );
}

export default SupportPage;
