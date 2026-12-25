import {useRef} from "react";
import Loading from "../ui/elements/Loading";
import {useQuery} from "@tanstack/react-query";
import axiosInstance from "../../services/api/axiosConfig";
import {API_ENDPOINTS} from "../../services/api/apiEndpoints";

interface BidAskSpreadTableProps {
    type: "gold" | "silver";
}

interface PriceData {
    id: number;
    price: string;
    type: string;
    is_representative: boolean;
    created_at: string;
}

function BidAskSpreadTable({type}: BidAskSpreadTableProps) {
    const lastItemRef = useRef<HTMLTableRowElement>(null);

    const {data: repItems, isLoading: isRepLoading} = useQuery({
        queryKey: ["bid-ask-spread", type, true],
        queryFn: async () => {
            const response = await axiosInstance.get<{ data: PriceData[] }>(
                `${API_ENDPOINTS.BIDASKSPREAD}?type=${type}&is_representative=true`
            );
            return response.data.data;
        },
    });

    const {data: customerItems, isLoading: isCustomerLoading} = useQuery({
        queryKey: ["bid-ask-spread", type, false],
        queryFn: async () => {
            const response = await axiosInstance.get<{ data: PriceData[] }>(
                `${API_ENDPOINTS.BIDASKSPREAD}?type=${type}&is_representative=false`
            );
            return response.data.data;
        },
    });

    const typeText = type === "gold" ? "طلا" : "نقره";

    if (isRepLoading || isCustomerLoading) {
        return (
            <div className="bg-white p-4 rounded-lg flex items-center justify-center h-48">
                <Loading/>
            </div>
        );
    }

    const formatPrice = (price: string) => {
        const numericPrice = parseFloat(price);
        if (isNaN(numericPrice)) return "---";
        return numericPrice.toLocaleString().replaceAll(",", "/");
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString("fa-IR", {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className="w-full bg-white rounded-[5px] overflow-hidden shadow-md">
            <h2 className="text-[13px] p-[10px] rounded-[5px] font-semibold px-4 bg-[#001862] dashboard-h2-head">
                لیست قیمت‌های {typeText} آبشده
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
                <div className="border-l border-gray-200">
                    <div className="bg-gray-100 p-2 text-center font-semibold border-b border-gray-200  ">
                        نماینده
                    </div>
                    <div className="overflow-x-auto max-h-60 overflow-y-auto mini-scrollbar">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50"></thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                            {repItems && repItems.length > 0 ? (
                                repItems.map((item, index) => (
                                    <tr
                                        key={item.id}
                                        ref={index === repItems.length - 1 ? lastItemRef : null}
                                    >
                                        <td className="px-2 py-2 whitespace-nowrap text-sm font-medium text-gray-900 w-1/12">
                                            {formatTime(item.created_at)}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap font-semibold text-[#936400] text-[14px] text-center w-10/12">
                                            {formatPrice(item.price)} ریال
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-sm w-1/12">
                        <span
                            className="inline-flex dir-ltr items-center px-2.5 py-0.5 rounded-md min-w-12 text-center justify-center text-xs font-medium text-amber-600 bg-amber-100">
                          {typeText}
                        </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={3}>
                      <span className="block my-6 text-center font-bold text-gray-300">
                        دیتایی برای نمایش وجود ندارد
                      </span>
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div>
                    <div className="bg-gray-100 p-2 text-center font-semibold border-b border-gray-200 ">
                        مشتری عادی
                    </div>
                    <div className="overflow-x-auto max-h-60 overflow-y-auto mini-scrollbar">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50"></thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                            {customerItems && customerItems.length > 0 ? (
                                customerItems.map((item, index) => (
                                    <tr
                                        key={item.id}
                                        ref={
                                            index === customerItems.length - 1 ? lastItemRef : null
                                        }
                                    >
                                        <td className="px-2 py-2 whitespace-nowrap text-sm font-medium text-gray-900 w-1/12">
                                            {formatTime(item.created_at)}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap font-semibold text-[#936400] text-[14px] text-center w-10/12">
                                            {formatPrice(item.price)} ریال
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-sm w-1/12">
                        <span
                            className="inline-flex dir-ltr items-center px-2.5 py-0.5 rounded-md min-w-12 text-center justify-center text-xs font-medium text-amber-600 bg-amber-100">
                          {typeText}
                        </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={3}>
                      <span className="block my-6 text-center font-bold text-gray-300">
                        دیتایی برای نمایش وجود ندارد
                      </span>
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default BidAskSpreadTable;
