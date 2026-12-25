import { useNavigate } from "react-router";
import MainLayout from "../../components/MainLayout";
import { ArrorLeft, LinkIcon } from "../../components/icons";
import { useEffect, useState } from "react";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import axiosInstance from "../../services/api/axiosConfig";
import type { AboutData } from "../../utils/types/common.types";
import Loader from "../../components/Loader";
import SocialMediaLinks, { type SocialMediaLink } from "./SocialMediaLinks.tsx";

function AboutUsPage() {
  const [aboutData, setAboutData] = useState<AboutData>();
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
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
      title="درباره ما"
    >
      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <Loader caption="درحال دریافت اطلاعات" />
        </div>
      ) : (
        <div className="p-4 space-y-6 container mx-auto">
          <div className="flex flex-col w-full items-center">
            <img src={aboutData?.logo_link} className="w-20 " alt="" />
          </div>
          <div className="text-justify md:text-lg leading-10">
            {aboutData?.meta_content?.split("\n").map((line, index) => (
              <p key={index} className="mb-2">
                {line}
              </p>
            ))}
          </div>
          <hr className="border-gray-300" />
          {aboutData?.app_link_one ? (
            <>
              <div className="flex items-center justify-between">
                <span className="font-semibold">وبسایت ما :</span>
                <a
                  className="flex items-center text-sm gap-1"
                  href="https://https://kashkolgold.com/"
                >
                  <span className="pt-0.5">{aboutData?.app_link_one}</span>
                  <LinkIcon />
                </a>
              </div>
            </>
          ) : (
            ""
          )}
          {aboutData?.app_link_two ? (
            <div className="flex items-center justify-between">
              <div></div>
              <a
                className="flex items-center text-sm gap-1"
                href="https://https://kashkolgold.com/"
              >
                <span className="pt-0.5">{aboutData?.app_link_two}</span>
                <LinkIcon />
              </a>
            </div>
          ) : (
            ""
          )}
          {aboutData?.app_link_three ? (
            <div className="flex items-center justify-between">
              <div></div>
              <a
                className="flex items-center text-sm gap-1"
                href="https://https://kashkolgold.com/"
              >
                <span className="pt-0.5">{aboutData?.app_link_three}</span>
                <LinkIcon />
              </a>
            </div>
          ) : (
            ""
          )}
          {aboutData?.app_link_one ||
          aboutData?.app_link_two ||
          aboutData?.app_link_three ? (
            <hr className="border-gray-300" />
          ) : (
            ""
          )}
          <span className="font-semibold"> شبکه های مجازی</span>
          <SocialMediaLinks links={socialLinks} />
        </div>
      )}
    </MainLayout>
  );
}

export default AboutUsPage;
