import { useEffect, useState } from "react";
import Loading from "../ui/elements/Loading";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import axiosInstance from "../../services/api/axiosConfig";

interface BidAskSpreadData {
  BidAskSpreadGoldBuyRepresentative: number;
  BidAskSpreadGoldBuy: number;
  BidAskSpreadGoldSell: number;
  BidAskSpreadGoldSellRepresentative: number;
  BidAskSpreadSilverBuyRepresentative: number;
  BidAskSpreadSilverBuy: number;
  BidAskSpreadSilverSell: number;
  BidAskSpreadSilverSellRepresentative: number;
  BidAskSpreadCoinBarBuyRepresentative: number;
  BidAskSpreadCoinBarBuy: number;
  BidAskSpreadCoinBarSell: number;
  BidAskSpreadCoinBarSellRepresentative: number;
}

interface BidAskSpreadResponse {
  data: BidAskSpreadData;
}

const HeadPrices = () => {
  const [bidAskSpreadData, setBidAskSpreadData] =
    useState<BidAskSpreadData | null>(null);
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);

  const checkAccess = () => {
    const access = localStorage.getItem("spot-prices-access") === "true";
    setHasAccess(access);
    return access;
  };

  const fetchBidAskSpreadData = async () => {
    try {
      const response = await axiosInstance.get<BidAskSpreadResponse>(
        `${API_ENDPOINTS.BIDASKSPREAD}/calculatePrice`
      );
      setBidAskSpreadData(response.data.data);
    } catch (err) {
      console.error("خطا در دریافت داده‌های Bid-Ask Spread:", err);
    }
  };

  useEffect(() => {
    if (!checkAccess()) return;

    fetchBidAskSpreadData();

    const interval = setInterval(() => {
      fetchBidAskSpreadData();
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  if (hasAccess === false) return null;
  if (!bidAskSpreadData) return <Loading />;

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatSpreadPrice = (price: number) => {
    const isNegative = price < 0;
    const formattedPrice = price.toLocaleString().replaceAll(",", "/");
    return isNegative ? `−${formattedPrice}` : formattedPrice;
  };

  const getSpreadColor = (price: number) => {
    if (price > 0) return "text-green-600";
    if (price < 0) return "text-red-600";
    return "text-gray-500";
  };

  const renderBidAskSpreadCard = (value: number, title: string) => {
    const textColor = getSpreadColor(value);
    return (
      <div className="bg-gray-50 rounded px-2 py-1.5">
        <div className="text-[12px] font-bold mb-0.5 text-gray-600">
          {title}
        </div>
        <div className="flex justify-between items-center gap-1.5">
          <div className="text-[12px] text-gray-500">
            {formatTime(new Date().toISOString())}
          </div>
          <div className={`font-semibold text-[16px] ${textColor}`}>
            {formatSpreadPrice(value)}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* طلای آبشده */}
      <div className="bg-white rounded-lg overflow-hidden p-2.5">
        <h2 className="text-[12px] px-2 py-1 rounded font-semibold mb-2 text-white bg-[#001862]">
          طلای آبشده
        </h2>
        <div className="space-y-1.5">
          {renderBidAskSpreadCard(bidAskSpreadData.BidAskSpreadGoldBuy, "خرید")}
          {renderBidAskSpreadCard(
            bidAskSpreadData.BidAskSpreadGoldSell,
            "فروش"
          )}
          {renderBidAskSpreadCard(
            bidAskSpreadData.BidAskSpreadGoldBuyRepresentative,
            "خرید از نماینده "
          )}
          {renderBidAskSpreadCard(
            bidAskSpreadData.BidAskSpreadGoldSellRepresentative,
            "فروش به نماینده"
          )}
        </div>
      </div>

      {/* سکه و شمش */}
      <div className="bg-white rounded-lg overflow-hidden p-2.5">
        <h2 className="text-[12px] px-2 py-1 rounded font-semibold mb-2 text-white bg-[#001862]">
          سکه و شمش
        </h2>
        <div className="space-y-1.5">
          {renderBidAskSpreadCard(
            bidAskSpreadData.BidAskSpreadCoinBarBuy,
            "خرید"
          )}
          {renderBidAskSpreadCard(
            bidAskSpreadData.BidAskSpreadCoinBarSell,
            "فروش"
          )}
          {renderBidAskSpreadCard(
            bidAskSpreadData.BidAskSpreadCoinBarBuyRepresentative,
            "خرید از نماینده "
          )}
          {renderBidAskSpreadCard(
            bidAskSpreadData.BidAskSpreadCoinBarSellRepresentative,
            "فروش به نماینده"
          )}
        </div>
      </div>

      {/* نقره */}
      <div className="bg-white rounded-lg overflow-hidden p-2.5">
        <h2 className="text-[12px] px-2 py-1 rounded font-semibold mb-2 text-white bg-[#001862]">
          نقره
        </h2>
        <div className="space-y-1.5">
          {renderBidAskSpreadCard(
            bidAskSpreadData.BidAskSpreadSilverBuy,
            "خرید"
          )}
          {renderBidAskSpreadCard(
            bidAskSpreadData.BidAskSpreadSilverSell,
            "فروش"
          )}
          {renderBidAskSpreadCard(
            bidAskSpreadData.BidAskSpreadSilverBuyRepresentative,
            "خرید از نماینده "
          )}
          {renderBidAskSpreadCard(
            bidAskSpreadData.BidAskSpreadSilverSellRepresentative,
            "فروش به نماینده"
          )}
        </div>
      </div>
    </>
  );
};

export default HeadPrices;
