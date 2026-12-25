import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { Order } from "../../utils/types/common.types";
import { useSearchParams } from "react-router";
import { toast } from "react-toastify";
import useDebounce from "../../hooks/useDebounce";
import BankFilters from "../../components/banks/BankFilters";
import BankTable from "../../components/banks/BankTable";

interface OrderExtraField {
  [bankName: string]: number;
}

function TodayBanks() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, extraFields, isLoading, callApi } = useApi<
    Order,
    OrderExtraField
  >();

  const [initialLoad, setInitialLoad] = useState(true);

  const [filters, setFilters] = useState({
    customer_name: "",
    customer_mobile: "",
  });

  const debouncedUserName = useDebounce(filters.customer_name, 1000);
  const debouncedMobile = useDebounce(filters.customer_mobile, 1000);

  const fetchOrders = async (page: number = 1) => {
    let url = `${API_ENDPOINTS.TODAY_BANK}?paginate=15&sort=desc&sortBy=created_at&page=${page}&created_at_today=true`;

    if (debouncedUserName) url += `&customer_name=${debouncedUserName}`;
    if (debouncedMobile) url += `&customer_mobile=${debouncedMobile}`;

    await callApi("get", url, undefined, true);
    setSearchParams({ page: page.toString() });
  };

  useEffect(() => {
    if (initialLoad) {
      setCurrentPage(1);
      fetchOrders(1);
      setInitialLoad(false);
    }
  }, []);

  useEffect(() => {
    if (!initialLoad) {
      fetchOrders(currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchOrders(1);
    }
  }, [debouncedUserName, debouncedMobile]);

  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleDeleteOrder = async (orderId: number) => {
    await callApi("delete", `${API_ENDPOINTS.ORDERS}?order_id=${orderId}`);
    await fetchOrders(currentPage);
    toast.success("سفارش با موفقیت حذف شد.");
  };

  return (
    <Layout hideTable={true}>
      <div className="overflow-x-auto whitespace-nowrap hide-scrollbar pb-4">
        <div className="inline-flex gap-4">
          {Object.entries(extraFields || {}).map(([bankName, amount]) => (
            <div
              key={bankName}
              className="bg-white rounded-[5px] overflow-hidden p-3 inline-block min-w-[240px] border border-gray-200"
            >
              <h2 className="text-[13px] p-[10px] rounded-[5px] font-semibold mb-2 px-4 text-white bg-[#001862]">
                {bankName}
              </h2>

              <div className="flex justify-between items-center p-2">
                <div className="text-sm text-gray-500">مبلغ:</div>
                <div className="font-semibold text-[#936400] text-[14px]">
                  {Number(amount).toLocaleString().replaceAll(",", "/")} ریال
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <h1 className="text-xl font-bold mb-2">بانک امروز</h1>
      <p className="text-gray-500 mb-6">مدیریت بانک امروز</p>
      <div className="bg-white p-4 rounded-lg shadow-md">
        <BankFilters
          type="today"
          filters={filters}
          onFilterChange={handleFilterChange}
        />
        <BankTable
          orders={paginatedData?.data || []}
          onDeleteOrder={handleDeleteOrder}
          isLoading={isLoading}
          fetchOrders={() => fetchOrders(currentPage)}
          currentPage={currentPage}
        />
      </div>

      {paginatedData && (
        <div className="mt-6">
          <Pagination
            currentPage={paginatedData.current_page}
            lastPage={paginatedData.last_page}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </Layout>
  );
}

export default TodayBanks;
