import { useRef } from "react";
import Loading from "../ui/elements/Loading";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "../../services/api/axiosConfig";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import formatJalaliDate from "../../utils/formatData";

interface BidAskSpreadListProps {
    title: string;
    type: "gold" | "silver";
    isRepresentative: boolean;
}

interface PriceData {
    id: number;
    price: string;
    type: string;
    is_representative: boolean;
    created_at: string;
}

function BidAskSpreadList({
                              title,
                              type,
                              isRepresentative,
                          }: BidAskSpreadListProps) {
    const lastItemRef = useRef<HTMLTableRowElement>(null);

    const { data: items, isLoading } = useQuery({
        queryKey: ["bid-ask-spread", type, isRepresentative],
        queryFn: async () => {
            const response = await axiosInstance.get<{ data: PriceData[] }>(
                `${API_ENDPOINTS.BIDASKSPREAD}?type=${type}&is_representative=${isRepresentative}`
            );
            return response.data.data;
        },
    });

    if (isLoading) {
        return (
            <div className="bg-white p-4 rounded-lg flex items-center justify-center h-48">
                <Loading />
            </div>
        );
    }

    const formatPrice = (price: string) => {
        const numericPrice = parseFloat(price);
        if (isNaN(numericPrice)) return "---";
        return numericPrice.toLocaleString().replaceAll(",", "/")
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat("fa-IR", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
        }).format(date);
    };

    return (
        <div className="bg-white rounded-[5px] overflow-hidden shadow-md">
            <div className="bg-gradient-to-r from-[#a27a25] to-[#936f22] text-white p-3">
                <h6 className="font-medium text-center">{title}</h6>
            </div>
            <div className="overflow-x-auto max-h-96">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 sticky top-0">
                    <tr>
                        <th className="px-4 py-2 text-right font-semibold">ردیف</th>
                        <th className="px-4 py-2 text-right font-semibold">قیمت (ریال)</th>
                        <th className="px-4 py-2 text-right font-semibold">تاریخ ثبت</th>
                    </tr>
                    </thead>
                    <tbody>
                    {items && items.length > 0 ? (
                        items.map((item, index) => (
                            <tr
                                key={item.id}
                                ref={index === items.length - 1 ? lastItemRef : null}
                                className={`border-b hover:bg-gray-50 transition-colors ${
                                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                                }`}
                            >
                                <td className="px-4 py-3 text-gray-700">{index + 1}</td>
                                <td className="px-4 py-3 font-semibold text-[#a27a25]">
                                    {formatPrice(item.price)}
                                </td>
                                <td className="px-4 py-3 text-gray-600 text-xs">
                                    {formatJalaliDate(item.created_at, {includeDate: true})}
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={3} className="px-4 py-8 text-center text-gray-500">
                                هیچ قیمتی ثبت نشده است
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default BidAskSpreadList;
