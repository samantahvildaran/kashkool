// @ts-nocheck
import Layout from "../../components/shared/Layout.tsx";
import NewTodayPrice from "../components/dashboard/NewTodayPrice";
import IncomeSourceCard from "../../components/dashboard/IncomeSourceCard.tsx";
import OrdersTable from "../../components/orders/OrdersTable.tsx";
import TodaySalesCard from "../../components/dashboard/TodaySalesCard.tsx";
import SafeInventory from "../../components/dashboard/SafeInventory.tsx";
import axiosInstance from "../../services/api/axiosConfig.ts";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints.ts";
import ProductPriceCalculator from "../../components/dashboard/ProductPriceCalculator.tsx";
import { useState, useEffect } from "react";
import PriceTableWithPagination from "../../components/dashboard/PriceTableWithPagination.tsx";
import CoinPriceList from "../../components/dashboard/CoinPriceList.tsx";
import DashboardCharts from "../../components/dashboard/DashboardCharts";
import SilverBarList from "../../components/dashboard/SilverBarList.tsx";
import SilverBarPriceList from "../../components/dashboard/SilverBarPriceList.tsx";
import BidAskSpreadForm from "../../components/dashboard/BidAskSpreadForm.tsx";
import BidAskSpreadTable from "../../components/dashboard/BidAskSpreadTable.tsx";
import CheckPriceForm from "../../components/dashboard/CheckPriceForm.tsx";
import ProfitMarginForm from "../../components/dashboard/ProfitMarginForm.tsx";

function Dashboard() {
  const [dashboardData, setDashboardData] = useState<{
    data: DashboardData | null;
  }>();
  const [sellSpotId, setSellSpotId] = useState(0);
  const [buySpotId, setBuySpotId] = useState(0);

  const [orderAccess, setOrderAccess] = useState("false");
  const [coinAccess, setCoinAccess] = useState("false");
  const [spotAccess, setSpotAccess] = useState("false");
  useEffect(() => {
    const ord = localStorage.getItem("orders-today");
    const bidc = localStorage.getItem("bid-ask-spread-coin");
    const spots = localStorage.getItem("spot-prices-access");
    const sett = localStorage.getItem("general-setting");
    if (ord) setOrderAccess(ord);
    if (bidc) setCoinAccess(bidc);
    if (spots) setSpotAccess(spots);
    if (sett) setSpotAccess(spots as string);
  }, []);

  const fetchDashboardData = async () => {
    const response = await axiosInstance.get<{ data: DashboardData }>(
      `${API_ENDPOINTS.DASHBOARD}`
    );
    setDashboardData(response.data);
  };

  const fetchSpotPriceTypes = async () => {
    const response = await axiosInstance.get<{
      data: { id: number; slug: string }[];
    }>(`${API_ENDPOINTS.TYPES}?category=spot_price_type`);
    const spotTypes = response.data.data;
    const meltedBuy = spotTypes.find(
      (type) => type.slug === "spot_price_type_melted_buy"
    );
    const meltedSell = spotTypes.find(
      (type) => type.slug === "spot_price_type_melted_sell"
    );
    if (meltedBuy) setBuySpotId(meltedBuy.id);
    if (meltedSell) setSellSpotId(meltedSell.id);
  };

  useEffect(() => {
    const dash = localStorage.getItem("admin-dashboard");
    if (dash == "true") {
      fetchDashboardData();
    }
    fetchSpotPriceTypes();
  }, []);

  const getLastPrice = (priceArray?: Array<{ price: string }>) => {
    if (!priceArray || priceArray.length === 0) return undefined;
    return priceArray[0]?.price;
  };

  const getLastRepresentativePrice = (items?: any[]) => {
    if (!items) return undefined;
    return items[0].price;
  };

  const getLastCustomerPrice = (items?: any[]) => {
    if (!items) return undefined;
    return items[0].price;
  };

  const getLastPriceByType = (items?: any[], isRepresentative = false) => {
    if (!items || items.length === 0) return undefined;
    const filtered = items.filter(
      (item) => item.is_representative === (isRepresentative ? 1 : 0)
    );
    if (filtered.length === 0) return undefined;
    const lastItem = filtered.reduce((prev, curr) =>
      curr.id > prev.id ? curr : prev
    );
    return parseFloat(lastItem.price);
  };

  const getProfitMarginPrices = () => {
    return {
      coinBarRetailBuy: getLastPriceByType(
        dashboardData?.data?.bidAskSpreadCoinBarBuy,
        false
      ),
      coinBarRetailSell: getLastPriceByType(
        dashboardData?.data?.bidAskSpreadCoinBarSell,
        false
      ),
      meltedRetailBuy: getLastPriceByType(
        dashboardData?.data?.bidAskSpreadGoldBuy,
        false
      ),
      meltedRetailSell: getLastPriceByType(
        dashboardData?.data?.bidAskSpreadGoldSell,
        false
      ),
      silverRetailBuy: getLastPriceByType(
        dashboardData?.data?.bidAskSpreadSilverBuy,
        false
      ),
      silverRetailSell: getLastPriceByType(
        dashboardData?.data?.bidAskSpreadSilverSell,
        false
      ),

      coinBarWholesaleBuy: getLastPriceByType(
        dashboardData?.data?.bidAskSpreadCoinBarBuy,
        true
      ),
      coinBarWholesaleSell: getLastPriceByType(
        dashboardData?.data?.bidAskSpreadCoinBarSell,
        true
      ),
      meltedWholesaleBuy: getLastPriceByType(
        dashboardData?.data?.bidAskSpreadGoldBuy,
        true
      ),
      meltedWholesaleSell: getLastPriceByType(
        dashboardData?.data?.bidAskSpreadGoldSell,
        true
      ),
      silverWholesaleBuy: getLastPriceByType(
        dashboardData?.data?.bidAskSpreadSilverBuy,
        true
      ),
      silverWholesaleSell: getLastPriceByType(
        dashboardData?.data?.bidAskSpreadSilverSell,
        true
      ),
    };
  };

  return (
    <Layout
      fetchDashboardData={fetchDashboardData}
      lastMeltedPrice={dashboardData?.data?.spotPrices?.[0]?.price}
      lastSilverPrice={dashboardData?.data?.spotPricesSilver?.[0]?.price}
    >
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 items-stretch w-full">
        <div className={"col-span-4 flex gap-x-4 max-md:flex-col gap-y-4"}>
          <div className="flex-1">
            <ProfitMarginForm
              fetchDashboardData={fetchDashboardData}
              lastPrices={getProfitMarginPrices()}
            />
          </div>
        </div>
        <div className="size-full col-span-4 flex items-center gap-4 max-md:flex-col">
          {dashboardData && <DashboardCharts />}
        </div>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-4 md:grid-cols-2 gap-4 items-stretch w-full mt-4">
        <div className={"col-span-4 flex gap-4 max-md:flex-col"}>
          {buySpotId && spotAccess === "true" && (
            <PriceTableWithPagination
              fieldName="spotPrices"
              title="مظنه های ثبت شده"
            />
          )}
        </div>
      </div>
      {dashboardData && (
        <div className="grid grid-cols-6 lg:grid-cols-12 gap-4 items-stretch my-4">
          <IncomeSourceCard
            title="خريد امروز"
            subtitle="منابع درآمد"
            items={dashboardData?.data?.fetchOrderDailyBuys}
            colorScheme="primary"
          />
          <IncomeSourceCard
            title="فروش امروز"
            subtitle="منابع درآمد"
            items={dashboardData?.data?.fetchOrderDailySales}
            colorScheme="secondary"
          />
        </div>
      )}
      <div className="grid grid-cols-6 lg:grid-cols-12 gap-4 items-stretch my-4">
        {coinAccess === "true" && <CoinPriceList />}
      </div>
      <div className="grid grid-cols-6 lg:grid-cols-12 gap-4 items-stretch my-4">
        {coinAccess === "true" && <SilverBarPriceList />}
      </div>
      {dashboardData && (
        <div className="grid grid-cols-12 gap-4 items-stretch mt-4">
          {orderAccess === "true" && <OrdersTable />}
          <TodaySalesCard
            salesData={dashboardData?.data?.fetchOrderDailySales}
          />
        </div>
      )}
      {dashboardData && (
        <div className="grid grid-cols-12 gap-4 items-stretch mt-4">
          <ProductPriceCalculator products={dashboardData?.data?.products} />
          <SafeInventory items={dashboardData?.data?.fetchInventoryStock} />
        </div>
      )}
    </Layout>
  );
}

export default Dashboard;
