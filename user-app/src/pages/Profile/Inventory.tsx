//
import {useNavigate} from "react-router";
import MainLayout from "../../components/MainLayout";
import {ArrorLeft} from "../../components/icons";
import {API_ENDPOINTS} from "../../services/api/apiEndpoints";
import type {Extra, ProfileResponseType} from "../../utils/types/common.types";
import axiosInstance from "../../services/api/axiosConfig";
import {useEffect, useState} from "react";

function InventoryPage() {
    const [extraData, setExtraData] = useState<Extra | null>(null);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const fetchProfile = async () => {
        try {
            const response = await axiosInstance.get<ProfileResponseType>(`${API_ENDPOINTS.PROFILE}`);
            setExtraData(response?.data?.extra_field);
        } catch (err) {
            console.error("Error fetching profile", err);
            setError("There was an issue fetching the profile data.");
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    return (
        <MainLayout
            icon={<div className="rotate-180" onClick={() => navigate(-1)}><ArrorLeft color="#1c1c1c"/></div>}
            title="موجودی طلایی"
        >
            <div className="p-4 space-y-6 container mx-auto">
                <div className="bg-grad-yellow w-full rounded-2xl p-4 px-10">
                    <div className="flex justify-between items-center">
                        <div
                            className="font-semibold flex items-center max-md:flex-col md:gap-x-15 max-md:gap-y-5 flex-wrap">
                            <div>
                                <h6 className="text-xl">موجودی طلا :</h6>
                                <span className="mb-2 block">
                                    {extraData?.summary?.gold?.total_weight || "0"} گرم
                                </span>
                                <h6 className="text-xl">ارزش ریالی طلا:</h6>
                                <span>
                                    {extraData?.summary?.gold?.total_sale_price
                                        ? Number(extraData?.summary?.gold.total_sale_price).toLocaleString().replaceAll(",", "/")
                                        : "0"} ریال
                                </span>
                            </div>
                            <span className="max-md:w-full max-md:h-px md:w-px md:h-16 bg-white/50"></span>
                            <div>
                                <h6 className="text-xl">موجودی نقره :</h6>
                                <span className="mb-2 block">
                                    {extraData?.summary?.silver?.total_weight || "0"} گرم
                                </span>
                                <h6 className="text-xl">ارزش ریالی نقره:</h6>
                                <span>
                                    {extraData?.summary?.silver?.total_sale_price
                                        ? Number(extraData?.summary?.silver.total_sale_price).toLocaleString().replaceAll(",", "/")
                                        : "0"} ریال
                                </span>
                            </div>
                        </div>
                        <img className="w-32" src="/images/gold-2.png" alt="gold inventory"/>
                    </div>
                </div>
            </div>
            {error && <div className="text-red-500 text-center mt-4">{error}</div>}
        </MainLayout>
    );
}

export default InventoryPage;
