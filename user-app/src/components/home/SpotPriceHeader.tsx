// @ts-nocheck
import { useQuery } from "@tanstack/react-query";
import {
  Coins,
  TrendingUp,
  TrendingDown,
  Clock,
  AlertTriangle,
  BarChart3,
} from "lucide-react";
import { useMemo } from "react";
import axiosInstance from "../../services/api/axiosConfig";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";

interface ProductPrice {
  name: string;
  price: number;
}

interface SpotPrices {
  coin_sell: string;
  coin_buy: string;
  melted_buy: string;
  melted_sell: string;
  product_prices: ProductPrice[];
  timestamp: string;
}

const fetchSpotPrices = async (): Promise<SpotPrices> => {
  const response = await axiosInstance.get(API_ENDPOINTS.SPOT_PRICE_STREAM);
  return response.data;
};

const PremiumSpotPrices = () => {
  const {
    data: spotPrices,
    isLoading,
    isError,
  } = useQuery<SpotPrices>({
    queryKey: ["spotPrices"],
    queryFn: fetchSpotPrices,
    refetchInterval: 60000, // هر ۱ دقیقه
    refetchOnWindowFocus: false,
    retry: 3, // حداکثر ۳ تلاش مجدد در صورت خطا
  });

  const lastUpdate = useMemo(() => {
    if (!spotPrices?.timestamp) return "";
    const timestamp = new Date(spotPrices.timestamp);
    return timestamp.toLocaleTimeString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }, [spotPrices]);
  const formatPrice = (price: number | string) => {
    return price.toLocaleString().replaceAll(",", "/");
  };
  const PriceCard = ({
    title,
    buyPrice,
    sellPrice,
    icon: Icon,
  }: {
    title: string;
    buyPrice: string;
    sellPrice: string;
    icon: any;
  }) => (
    <div className="group relative overflow-hidden rounded-xl bg-white/90 backdrop-blur-sm p-4 shadow-lg transition-all duration-300 hover:shadow-xl hover:bg-white border border-amber-100">
      <div className="absolute inset-0 bg-gradient-to-br from-amber-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
              <Icon className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-bold text-gray-800">{title}</span>
          </div>
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 border border-emerald-200">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
                <TrendingUp className="w-3 h-3 text-white" />
              </div>
              <span className="text-xs font-medium text-gray-700">خرید</span>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold text-gray-900">
                {formatPrice(buyPrice)}
              </div>
              <div className="text-xs text-gray-500">ریال</div>
            </div>
          </div>

          <div className="flex items-center justify-between p-2 rounded-lg bg-rose-50 border border-rose-200">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-rose-500 flex items-center justify-center">
                <TrendingDown className="w-3 h-3 text-white" />
              </div>
              <span className="text-xs font-medium text-gray-700">فروش</span>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold text-gray-900">
                {formatPrice(sellPrice)}
              </div>
              <div className="text-xs text-gray-500">ریال</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const CoinPriceCard = ({ coin }: { coin: ProductPrice }) => (
    <div className="group relative overflow-hidden rounded-lg bg-white p-3 shadow-md transition-all duration-300 hover:shadow-lg border border-amber-100">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-gradient-to-r from-amber-400 to-amber-600 flex items-center justify-center">
            <Coins className="w-3 h-3 text-white" />
          </div>
          <h4 className="font-medium text-gray-800 text-xs">{coin.name}</h4>
        </div>
      </div>

      <div className="text-right pt-2 border-t border-amber-100 space-y-1.5">
        {coin.buy_price > 0 || coin.sell_price > 0 ? (
          <>
            <div className="text-center p-2.5 flex items-center justify-between font-medium bg-green-50 text-green-500 text-xs rounded-sm">
              <span> فروش به شما:</span>
              {formatPrice(coin.buy_price || 0)} ریال
            </div>
            <div className="text-center p-2.5 flex items-center justify-between font-medium bg-red-50 text-red-500 text-xs rounded-sm">
              <span> خرید از شما:</span>
              {formatPrice(coin.sell_price || 0)} ریال
            </div>
          </>
        ) : (
          <div className="text-gray-500 text-xs">ناموجود</div>
        )}
      </div>
    </div>
  );

  const LoadingSkeleton = () => (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="animate-pulse rounded-xl bg-white p-4 border border-amber-100"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-amber-200"></div>
                <div className="h-3 w-16 rounded bg-amber-200"></div>
              </div>
              <div className="h-2 w-2 rounded-full bg-amber-200"></div>
            </div>
            <div className="space-y-2">
              {[1, 2, 3].map((j) => (
                <div key={j} className="p-2 rounded-lg bg-gray-100">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-gray-200"></div>
                      <div className="h-2 w-8 rounded bg-gray-200"></div>
                    </div>
                    <div className="space-y-1">
                      <div className="h-3 w-16 rounded bg-gray-200"></div>
                      <div className="h-2 w-8 rounded bg-gray-200"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="relative">
      <div className="relative rounded-2xl bg-gradient-to-br from-white via-amber-50/20 to-white overflow-hidden border border-amber-200/50 shadow-lg">
        <div className="relative z-10 p-4">
          <div className="text-center mb-6">
            <div className="flex items-center justify-center flex-wrap gap-2 text-xs">
              {lastUpdate && (
                <div className="flex items-center gap-1 px-3 py-1 bg-white/80 rounded-full border border-amber-200/50">
                  <Clock className="w-3 h-3 text-amber-600" />
                  <span className="text-amber-700">{lastUpdate}</span>
                </div>
              )}
              {isError && (
                <div className="flex items-center gap-1 px-3 py-1 bg-rose-100 rounded-full border border-rose-300/50">
                  <AlertTriangle className="w-3 h-3 text-rose-400" />
                  <span className="text-rose-600">خطا در اتصال</span>
                </div>
              )}
            </div>
          </div>
          {!spotPrices || isLoading ? (
            <LoadingSkeleton />
          ) : (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2">
                <PriceCard
                  title="قیمت هر گرم 18 عیار"
                  buyPrice={spotPrices.gold_18_sell}
                  sellPrice={spotPrices.gold_18_buy}
                  icon={Coins}
                />
                <PriceCard
                  title="قیمت هر گرم 24 عیار"
                  buyPrice={spotPrices.gold_24_sell}
                  sellPrice={spotPrices.gold_24_buy}
                  icon={Coins}
                />
                <PriceCard
                  title="قیمت هر گرم نقره"
                  buyPrice={spotPrices.silver_sell}
                  sellPrice={spotPrices.silver_buy}
                  icon={BarChart3}
                />
                <PriceCard
                  title="مظنه طلای آب‌شده"
                  buyPrice={spotPrices.melted_gold_sell}
                  sellPrice={spotPrices.melted_gold_buy}
                  icon={BarChart3}
                />
              </div>
              {spotPrices.product_prices?.length > 0 && (
                <div className="space-y-4">
                  <div className="text-center">
                    <h2 className="text-lg font-bold text-gray-800">
                      {" "}
                      قیمت سکه بانکی{" "}
                    </h2>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {spotPrices.product_prices.map((coin) => (
                      <CoinPriceCard key={coin.name} coin={coin} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PremiumSpotPrices;
