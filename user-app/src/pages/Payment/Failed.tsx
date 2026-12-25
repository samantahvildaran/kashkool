import { useEffect, useState } from "react";
import MainLayout from "../../components/MainLayout";
import type { AboutData } from "../../utils/types/common.types";
import axiosInstance from "../../services/api/axiosConfig";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";

function FailedPage() {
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
    <MainLayout icon={<div></div>} title="پرداخت ناموفق">
      <div className="p-4 space-y-2 container mx-auto flex flex-col items-center">
        <img className="md:w-32 w-28" src="/images/failed.png" alt="" />
        <h6 className="font-bold text-lg mb-7 m-5">
          خرید با موفقیت پرداخت و ثبت شد.
        </h6>
        <div className="flex flex-col max-w-xl w-full text-sm md:text-base">
          <div className="w-full flex items-center justify-start border-t border-gray-300 py-3 px-2 gap-2">
            <span>تاریخ پرداخت: </span>
            <span className="font-semibold text-[#051061]">1404/02/08</span>
          </div>
          <div className="w-full flex items-center justify-start border-t border-gray-300 py-3 px-2 gap-2">
            <span>شماره تراکنش: </span>
            <span className="font-semibold text-[#051061]">654654312</span>
          </div>
          <div className="w-full flex items-center justify-start border-t border-gray-300 py-3 px-2 gap-2">
            <span>مبلغ: </span>
            <span className="font-semibold text-[#051061]">
              12.000.000 ریال
            </span>
          </div>
          <div className="w-full flex items-center justify-start border-t border-gray-300 py-3 px-2 gap-2">
            <span>شماره پیگری: </span>
            <span className="font-semibold text-[#051061]">654564564</span>
          </div>
        </div>
        <div className="flex font-bold text-lg gap-2 mt-5">
          <span>ارتباط با پشتیبانی : </span>
          <a>{aboutData?.phone_number}</a>
        </div>
        <a
          href={`tel:${aboutData?.phone_number}`}
          className="mt-4 bg-[#00B6C8] p-1 rounded-lg flex items-center text-white gap-2 min-w-60 justify-evenly"
        >
          <img className="w-10 h-10" src="/images/phone.png" alt="" />
          تماس مستقیم
        </a>
      </div>
    </MainLayout>
  );
}

export default FailedPage;
