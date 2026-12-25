import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { Order } from "../../utils/types/common.types";
import { toast } from "react-toastify";
import useDebounce from "../../hooks/useDebounce";
import moment from "jalali-moment";
import StatsContainer from "../../components/ui/elements/StatsContainer";
import StatCard from "../../components/ui/elements/StatCard";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCashRegister,
  faCoins,
  faShoppingCart,
} from "@fortawesome/free-solid-svg-icons";
import MeltedBalancedOrdersFilters from "../../components/orders/MeltedBalancedOrdersFilters";
import MeltedBalancedOrdersTable from "../../components/orders/MeltedBalancedOrdersTable";

interface OrderExtraField {
  calculateWeightAndPriceMelted: {
    buy_price: number;
    buy_weight: number;
    sell_price: number;
    sell_weight: number;
  };
}

function MeltedBalancedOrders() {
  const {
    paginatedData: buyData,
    isLoading: isBuyLoading,
    callApi: callBuyApi,
  } = useApi<Order, OrderExtraField>();
  const [buyCurrentPage, setBuyCurrentPage] = useState(1);
  const [buyFilters, setBuyFilters] = useState({
    customer_name: "",
    invoice_number: "",
    status_id: "",
    payment_type_id: "",
    total_price_from: "",
    total_price_to: "",
    created_at_from: "",
    created_at_to: "",
  });
  const [buyTempFilters, setBuyTempFilters] = useState(buyFilters);

  const {
    paginatedData: sellData,
    isLoading: isSellLoading,
    callApi: callSellApi,
  } = useApi<Order, OrderExtraField>();

  const {
    extraFields: meltedBalanceExtraFields,
    callApi: callMeltedBalanceApi,
  } = useApi<Order, OrderExtraField>();

  const [sellCurrentPage, setSellCurrentPage] = useState(1);
  const [sellFilters, setSellFilters] = useState({
    customer_name: "",
    invoice_number: "",
    status_id: "",
    payment_type_id: "",
    total_price_from: "",
    total_price_to: "",
    created_at_from: "",
    created_at_to: "",
  });
  const [sellTempFilters, setSellTempFilters] = useState(sellFilters);

  const [initialLoad, setInitialLoad] = useState(true);

  const p2e = (es: string): string =>
    es.replace(/[۰-۹]/g, (d) =>
      String.fromCharCode("۰۱۲۳۴۵۶۷۸۹".indexOf(d) + 48)
    );

  const applyBuyFilters = () => {
    setBuyFilters(buyTempFilters);
  };

  const handleBuyTempFilterChange = (name: string, value: string) => {
    setBuyTempFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const debouncedBuyUserName = useDebounce(buyFilters.customer_name, 1000);
  const debouncedBuyInvoiceNumber = useDebounce(
    buyFilters.invoice_number,
    1000
  );
  const debouncedBuyMinAmount = useDebounce(buyFilters.total_price_from, 1000);
  const debouncedBuyMaxAmount = useDebounce(buyFilters.total_price_to, 1000);

  const applySellFilters = () => {
    setSellFilters(sellTempFilters);
  };

  const handleSellTempFilterChange = (name: string, value: string) => {
    setSellTempFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const debouncedSellUserName = useDebounce(sellFilters.customer_name, 1000);
  const debouncedSellInvoiceNumber = useDebounce(
    sellFilters.invoice_number,
    1000
  );
  const debouncedSellMinAmount = useDebounce(
    sellFilters.total_price_from,
    1000
  );
  const debouncedSellMaxAmount = useDebounce(sellFilters.total_price_to, 1000);
  const fetchExtra = async () => {
    const url = `${API_ENDPOINTS.ORDERS}/melted-balanced?melted_balanced=true`;
    await callMeltedBalanceApi("get", url, undefined, true);
  };

  const fetchBuyOrders = async (page: number = 1) => {
    let url = `${API_ENDPOINTS.ORDERS}/melted-balanced?paginate=15&sort=desc&sortBy=created_at&page=${page}&type=buy`;

    if (debouncedBuyUserName) url += `&customer_name=${debouncedBuyUserName}`;
    if (debouncedBuyInvoiceNumber)
      url += `&invoice_number=${debouncedBuyInvoiceNumber}`;
    if (buyFilters.status_id) url += `&status_id=${buyFilters.status_id}`;
    if (buyFilters.payment_type_id)
      url += `&payment_type_id=${buyFilters.payment_type_id}`;
    if (debouncedBuyMinAmount)
      url += `&total_price_from=${debouncedBuyMinAmount.replace(/,/g, "")}`;
    if (debouncedBuyMaxAmount)
      url += `&total_price_to=${debouncedBuyMaxAmount.replace(/,/g, "")}`;
    if (buyFilters.created_at_from)
      url += `&created_at_from=${moment(
        p2e(buyFilters.created_at_from),
        "jYYYY/jMM/jDD"
      ).format("YYYY-MM-DD")}`;
    if (buyFilters.created_at_to)
      url += `&created_at_to=${moment(
        p2e(buyFilters.created_at_to),
        "jYYYY/jMM/jDD"
      ).format("YYYY-MM-DD")}`;

    await callBuyApi("get", url, undefined, true);
  };

  const fetchSellOrders = async (page: number = 1) => {
    let url = `${API_ENDPOINTS.ORDERS}/melted-balanced?paginate=15&sort=desc&sortBy=created_at&page=${page}&type=sell`;

    if (debouncedSellUserName)
      url += `&customer_name=${debouncedSellUserName}`;
    if (debouncedSellInvoiceNumber)
      url += `&invoice_number=${debouncedSellInvoiceNumber}`;
    if (sellFilters.status_id) url += `&status_id=${sellFilters.status_id}`;
    if (sellFilters.payment_type_id)
      url += `&payment_type_id=${sellFilters.payment_type_id}`;
    if (debouncedSellMinAmount)
      url += `&total_price_from=${debouncedSellMinAmount.replace(/,/g, "")}`;
    if (debouncedSellMaxAmount)
      url += `&total_price_to=${debouncedSellMaxAmount.replace(/,/g, "")}`;
    if (sellFilters.created_at_from)
      url += `&created_at_from=${moment(
        p2e(sellFilters.created_at_from),
        "jYYYY/jMM/jDD"
      ).format("YYYY-MM-DD")}`;
    if (sellFilters.created_at_to)
      url += `&created_at_to=${moment(
        p2e(sellFilters.created_at_to),
        "jYYYY/jMM/jDD"
      ).format("YYYY-MM-DD")}`;

    await callSellApi("get", url, undefined, true);
  };

  useEffect(() => {
    if (initialLoad) {
      setBuyCurrentPage(1);
      setSellCurrentPage(1);
      fetchBuyOrders(1);
      fetchSellOrders(1);
      fetchExtra();
      setInitialLoad(false);
    }
  }, []);

  useEffect(() => {
    if (!initialLoad) {
      fetchBuyOrders(buyCurrentPage);
    }
  }, [buyCurrentPage]);

  useEffect(() => {
    if (!initialLoad) {
      fetchSellOrders(sellCurrentPage);
    }
  }, [sellCurrentPage]);

  useEffect(() => {
    if (!initialLoad) {
      setBuyCurrentPage(1);
      fetchBuyOrders(1);
    }
  }, [
    debouncedBuyUserName,
    debouncedBuyInvoiceNumber,
    debouncedBuyMinAmount,
    debouncedBuyMaxAmount,
    buyFilters.status_id,
    buyFilters.payment_type_id,
    buyFilters.created_at_from,
    buyFilters.created_at_to,
  ]);

  useEffect(() => {
    if (!initialLoad) {
      setSellCurrentPage(1);
      fetchSellOrders(1);
    }
  }, [
    debouncedSellUserName,
    debouncedSellInvoiceNumber,
    debouncedSellMinAmount,
    debouncedSellMaxAmount,
    sellFilters.status_id,
    sellFilters.payment_type_id,
    sellFilters.created_at_from,
    sellFilters.created_at_to,
  ]);

  const handleBuyPageChange = async (page: number) => {
    setBuyCurrentPage(page);
  };

  const handleSellPageChange = async (page: number) => {
    setSellCurrentPage(page);
  };

  const handleDeleteBuyOrder = async (orderId: number) => {
    await callBuyApi("delete", `${API_ENDPOINTS.ORDERS}/${orderId}`);
    await fetchBuyOrders(buyCurrentPage);
    toast.success("سفارش خرید با موفقیت حذف شد.");
  };

  const handleDeleteSellOrder = async (orderId: number) => {
    await callSellApi("delete", `${API_ENDPOINTS.ORDERS}/${orderId}`);
    await fetchSellOrders(sellCurrentPage);
    toast.success("سفارش فروش با موفقیت حذف شد.");
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">تراز آبشده</h1>
      <p className="text-gray-500 mb-6">مدیریت سفارشات ثبت شده در سیستم</p>

      <div className="mt-4 mb-1">
        <StatsContainer cols={3}>
          <StatCard
            showRialText={true}
            value={
              meltedBalanceExtraFields?.calculateWeightAndPriceMelted
                ?.buy_price || 0
            }
            title={"خرید امروز"}
            icon={
              <FontAwesomeIcon
                icon={faShoppingCart}
                className="w-[24px] h-[24px]  pt-1 pr-0.5"
              />
            }
            showBorder={false}
            isPrice={true}
          />
          <StatCard
            showRialText={true}
            value={
              meltedBalanceExtraFields?.calculateWeightAndPriceMelted
                ?.sell_price || 0
            }
            title={"فروش امروز"}
            icon={
              <FontAwesomeIcon
                icon={faCashRegister}
                className="w-[24px] h-[24px]  pt-1 pr-0.5"
              />
            }
            isPrice={true}
          />
          {meltedBalanceExtraFields?.calculateWeightAndPriceMelted
            ?.sell_price !== undefined &&
            meltedBalanceExtraFields?.calculateWeightAndPriceMelted
              ?.buy_price !== undefined && (
              <StatCard
                showRialText={true}
                value={
                  meltedBalanceExtraFields?.calculateWeightAndPriceMelted
                    ?.sell_price -
                  meltedBalanceExtraFields?.calculateWeightAndPriceMelted
                    ?.buy_price
                }
                title={"باقی مانده"}
                icon={
                  <FontAwesomeIcon
                    icon={faCoins}
                    className="w-[24px] h-[24px]  pt-1 pr-0.5"
                  />
                }
                isPrice={true}
              />
            )}
        </StatsContainer>
      </div>
      <div className="mb-4">
        <StatsContainer cols={3}>
          <StatCard
            showGramText={true}
            value={
              meltedBalanceExtraFields?.calculateWeightAndPriceMelted
                ?.buy_weight || 0
            }
            title={"خرید امروز"}
            icon={
              <FontAwesomeIcon
                icon={faShoppingCart}
                className="w-[24px] h-[24px]  pt-1 pr-0.5"
              />
            }
            showBorder={false}
            isPrice={true}
          />
          <StatCard
            showGramText={true}
            value={
              meltedBalanceExtraFields?.calculateWeightAndPriceMelted
                ?.sell_weight || 0
            }
            title={"فروش امروز"}
            icon={
              <FontAwesomeIcon
                icon={faCashRegister}
                className="w-[24px] h-[24px]  pt-1 pr-0.5"
              />
            }
            isPrice={true}
          />
          {meltedBalanceExtraFields?.calculateWeightAndPriceMelted
            ?.sell_weight !== undefined &&
            meltedBalanceExtraFields?.calculateWeightAndPriceMelted
              ?.buy_weight !== undefined && (
              <StatCard
                showGramText={true}
                value={
                  meltedBalanceExtraFields?.calculateWeightAndPriceMelted
                    ?.sell_weight -
                  meltedBalanceExtraFields?.calculateWeightAndPriceMelted
                    ?.buy_weight
                }
                title={"باقی مانده"}
                icon={
                  <FontAwesomeIcon
                    icon={faCoins}
                    className="w-[24px] h-[24px]  pt-1 pr-0.5"
                  />
                }
                isPrice={true}
              />
            )}
        </StatsContainer>
      </div>

      <div className="grid xl:grid-cols-2 grid-cols-1 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h2 className=" font-semibold">خرید آبشده</h2>
          </div>

          <MeltedBalancedOrdersFilters
            filters={buyTempFilters}
            onFilterChange={handleBuyTempFilterChange}
            applyFilters={applyBuyFilters}
            type="buy"
          />

          <MeltedBalancedOrdersTable
            orders={buyData?.data || []}
            onDeleteOrder={handleDeleteBuyOrder}
            isLoading={isBuyLoading}
            fetchOrders={() => fetchBuyOrders(buyCurrentPage)}
            currentPage={buyCurrentPage}
          />

          {buyData && (
            <div className="mt-4">
              <Pagination
                currentPage={buyData.current_page}
                lastPage={buyData.last_page}
                onPageChange={handleBuyPageChange}
              />
            </div>
          )}
        </div>

        <div className="bg-white p-4 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h2 className=" font-semibold">فروش آبشده</h2>
          </div>

          <MeltedBalancedOrdersFilters
            filters={sellTempFilters}
            onFilterChange={handleSellTempFilterChange}
            applyFilters={applySellFilters}
            type="sell"
          />

          <MeltedBalancedOrdersTable
            orders={sellData?.data || []}
            onDeleteOrder={handleDeleteSellOrder}
            isLoading={isSellLoading}
            fetchOrders={() => fetchSellOrders(sellCurrentPage)}
            currentPage={sellCurrentPage}
          />

          {sellData && (
            <div className="mt-4">
              <Pagination
                currentPage={sellData.current_page}
                lastPage={sellData.last_page}
                onPageChange={handleSellPageChange}
              />
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default MeltedBalancedOrders;
