// @ts-ignore
import { Link } from "react-router";
import { ArrorLeft } from "../icons";
import type {
  Extra,
  ProfileResponseType,
} from "../../utils/types/common.types";
import { useEffect, useState } from "react";
import axiosInstance from "../../services/api/axiosConfig";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";

function HomeInventory() {
  const [extraData, setExtraData] = useState<Extra>();
  const fetchProfile = async () => {
    try {
      const response = await axiosInstance.get<ProfileResponseType>(
        `${API_ENDPOINTS.PROFILE}`
      );
      setExtraData(response?.data?.extra_field);
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    fetchProfile();
  }, []);
  return (
    <Link
      to={"/profile/inventory"}
      className="w-full bg-[#051061] text-white rounded-2xl shadow p-4 text-sm flex items-center relative justify-between"
    >
      <div className="flex items-center w-full gap-3 ml-2 overflow-auto hide-scrollbar">
        <div className="rounded-full p-1 bg-white max-md:hidden">
          <img className="w-8" src="/images/Gold.png" />
        </div>
        <div className="flex items-center gap-x-4  shrink-0">
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex flex-col items-start gap-1">
              <span className="text-white">موجودی طلایی:</span>
              <span className="text-white">معادل به ریال:</span>
            </div>
            <div className="flex flex-col items-start gap-1">
              <span className="font-bold text-[#FFD700]">
                {extraData?.summary?.gold.total_weight || 0} گرم
              </span>
              <span className="font-bold">
                {Number(
                  extraData?.summary?.gold.total_sale_price || 0
                ).toLocaleString().replaceAll(",", "/")}
              </span>
            </div>
          </div>
          <span className="h-10 w-px bg-yellow-500"></span>
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex flex-col items-start gap-1">
              <span className="text-white">موجودی نقره ای:</span>
              <span className="text-white">معادل به ریال:</span>
            </div>
            <div className="flex flex-col items-start gap-1">
              <span className="font-bold text-[#FFD700]">
                {extraData?.summary?.silver.total_weight || 0} گرم
              </span>
              <span className="font-bold">
                {Number(
                  extraData?.summary?.silver.total_sale_price || 0
                ).toLocaleString().replaceAll(",", "/")}
              </span>
            </div>
          </div>
        </div>
      </div>
      <ArrorLeft color="#fff" />
    </Link>
  );
}

export default HomeInventory;
