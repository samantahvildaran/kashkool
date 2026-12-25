import { useNavigate } from "react-router";
import MainLayout from "../../components/MainLayout";
import {
  ArrorLeft,
  WhiteCallIcon,
  WhiteEmailIcon,
  WhiteLocationIcon,
  WhitePostalCodeIcon,
} from "../../components/icons";
import { useEffect, useState } from "react";
import type { AboutData } from "../../utils/types/common.types";
import axiosInstance from "../../services/api/axiosConfig";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Loader from "../../components/Loader";
import SocialMediaLinks, { type SocialMediaLink } from "./SocialMediaLinks";

function ContactUsPage() {
  const [aboutData, setAboutData] = useState<AboutData>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const fetchAboutData = async () => {
    try {
      setIsLoading(true);
      const response = await axiosInstance.get<{
        data: AboutData;
      }>(`${API_ENDPOINTS.ABOUT}`);
      setAboutData(response.data.data);
    } catch (err) {
      console.error("Error fetching profile data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAboutData();
  }, []);

  const socialLinks: SocialMediaLink[] &
    { iconUrl: string; bgColor: string }[] = [
    {
      type: "instagram",
      url: "https://instagram.com/kashkol.gold",
      label: "اینستاگرام کشکول",
      iconUrl:
        "https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Instagram_logo_2022.svg/1024px-Instagram_logo_2022.svg.png",
      bgColor: "bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400",
    },
    {
      type: "eitaa",
      url: "https://eitaa.com/kashkul_gold",
      label: "ایتای کشکول",
      iconUrl: "https://upload.wikimedia.org/wikipedia/en/5/5a/Eitaa_logo.png",
      bgColor: "bg-yellow-600",
    },
    {
      type: "whatsapp",
      url: "https://wa.me/989020902995",
      label: "واتساپ کشکول",
      iconUrl:
        "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/WhatsApp.svg/2044px-WhatsApp.svg.png",
      bgColor: "bg-green-500",
    },
  ];
  return (
    <MainLayout
      icon={
        <div className="rotate-180" onClick={() => navigate(-1)}>
          <ArrorLeft color="#1c1c1c" />
        </div>
      }
      title="ارتباط با ما"
    >
      {isLoading ? (
        <div className="h-40 flex items-center justify-center">
          <Loader caption="درحال دریافت اطلاعات" />
        </div>
      ) : (
        <div className="p-4 space-y-6 container mx-auto">
          <div className="border border-gray-300 rounded-lg p-4 flex justify-between items-center text-sm md:text-base">
            <div className="flex items-center gap-3">
              <div className="rounded-full p-3 bg-[#051061]">
                <WhiteLocationIcon />
              </div>
              <div className="flex flex-col gap-1">
                <span>آدرس</span>
                <span>{aboutData?.address}</span>
              </div>
            </div>
          </div>
          <div className="border border-gray-300 rounded-lg p-4 flex justify-between items-center text-sm md:text-base">
            <div className="flex items-center gap-3">
              <div className="rounded-full p-3 bg-[#051061]">
                <WhiteCallIcon />
              </div>
              <div className="flex flex-col gap-1">
                <span>شماره تماس</span>
                <span>{aboutData?.phone_number}</span>
              </div>
            </div>
          </div>
          <div className="border border-gray-300 rounded-lg p-4 flex justify-between items-center text-sm md:text-base">
            <div className="flex items-center gap-3">
              <div className="rounded-full p-3 bg-[#051061]">
                <WhiteEmailIcon />
              </div>
              <div className="flex flex-col gap-1">
                <span>ایمیل</span>
                <span>{aboutData?.email}</span>
              </div>
            </div>
          </div>
          <div className="border border-gray-300 rounded-lg p-4 flex justify-between items-center text-sm md:text-base">
            <div className="flex items-center gap-3">
              <div className="rounded-full p-3 bg-[#051061]">
                <WhitePostalCodeIcon />
              </div>
              <div className="flex flex-col gap-1">
                <span>کدپستی</span>
                <span>{aboutData?.post_code}</span>
              </div>
            </div>
          </div>
          <hr className="border-gray-300" />
          <div className="flex flex-col gap-2">
            <span className="font-semibold">شبکه های مجازی</span>
            <span className="text-gray-500 text-sm">همراه ما باشید!</span>
          </div>
          <SocialMediaLinks links={socialLinks} />
        </div>
      )}
    </MainLayout>
  );
}

export default ContactUsPage;
