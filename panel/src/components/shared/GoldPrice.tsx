import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { API_BASE_URL } from "../../utils/constants";

type GoldItem = {
  name_en: string;
  price: number;
  symbol: string;
};

const fetchGoldPrices = async (): Promise<GoldItem[]> => {
  const response = await axios.get(
    `${API_BASE_URL}/v1/admin/stream`
  );
  return response.data.prices;
};

export default function GoldPrice() {
  const [copiedPrice, setCopiedPrice] = useState<
    string | null
  >(null);

  const {
    data: prices = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["goldPrices"],
    queryFn: fetchGoldPrices,
    refetchInterval: 300000, // هر 5 دقیقه
    refetchOnWindowFocus: false, // وقتی کاربر برمی‌گرده به تب، دوباره درخواست نفرسته
  });

  const gold18 = prices.find(
    (p) => p.symbol === "IR_GOLD_18K"
  );
  const melted = prices.find(
    (p) => p.symbol === "IR_GOLD_MELTED"
  );

  const copyPrice = async (price: number, type: string) => {
    try {
      await navigator.clipboard.writeText(
        price.toLocaleString().replaceAll(",", "/")
      );
      setCopiedPrice(type);
      setTimeout(() => setCopiedPrice(null), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  return (
    <div className="max-md:hidden flex items-center text-xs gap-x-2 h-10 bg-gray-100 text-black font-bold rounded-xl px-6">
      <div className="size-2 bg-amber-500 rounded-full">
        {isLoading && (
          <div className="animate-ping h-3 w-3 rounded-full bg-amber-500"></div>
        )}
      </div>
      {isLoading ? (
        <span>در حال بارگذاری ...</span>
      ) : isError ? (
        <span className="text-red-500">
          سرویس ارائه دهنده پاسخگو نمی‌باشد
        </span>
      ) : gold18 || melted ? (
        <div className="flex items-center gap-x-3">
          {gold18 && (
            <div className="flex items-center gap-2">
              <span>قیمت لحظه ای طلا 18 عیار : </span>
              <span>
                {gold18.price?.toLocaleString().replaceAll(",", "/")}{" "}
                تومان
              </span>
              <button
                onClick={() =>
                  copyPrice(gold18.price, "gold18")
                }
                className="p-1 hover:bg-gray-200 rounded transition-colors duration-200 group"
                title="کپی کردن قیمت"
              >
                {copiedPrice === "gold18" ? (
                  <Check className="w-3 h-3 text-green-600" />
                ) : (
                  <Copy className="w-3 h-3 text-gray-600 group-hover:text-amber-600" />
                )}
              </button>
            </div>
          )}
          <span className="block h-8 w-px bg-black/20"></span>
          {melted && (
            <div className="flex items-center gap-2">
              <span>قیمت لحظه ای طلای آبشده : </span>
              <span>
                {melted.price?.toLocaleString().replaceAll(",", "/")}{" "}
                تومان
              </span>
              <button
                onClick={() =>
                  copyPrice(melted.price, "melted")
                }
                className="p-1 hover:bg-gray-200 rounded transition-colors duration-200 group"
                title="کپی کردن قیمت"
              >
                {copiedPrice === "melted" ? (
                  <Check className="w-3 h-3 text-green-600" />
                ) : (
                  <Copy className="w-3 h-3 text-gray-600 group-hover:text-amber-600" />
                )}
              </button>
            </div>
          )}
        </div>
      ) : (
        <span>داده‌ای برای نمایش وجود ندارد</span>
      )}
    </div>
  );
}
