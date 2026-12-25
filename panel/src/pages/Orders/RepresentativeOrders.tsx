import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { Order } from "../../utils/types/common.types";
import { useSearchParams } from "react-router";
import OrdersTable from "../../components/orders/OrdersTable";
import { toast } from "react-toastify";
import OrdersFilters from "../../components/orders/OrdersFilters";
import useDebounce from "../../hooks/useDebounce";
import StatCard from "../../components/ui/elements/StatCard";
import {
  BackEnterIcon,
  CalendarIcon,
  DubleTickIcon,
} from "../../components/ui/icons";
import StatsContainer from "../../components/ui/elements/StatsContainer";

interface OrderExtraField {
  countByStatus: {
    name: string;
    slug: string;
    qty: number;
  }[];
}

function RepresentativeOrders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, isLoading, callApi, extraFields } = useApi<
    Order,
    OrderExtraField
  >();
  const [initialLoad, setInitialLoad] = useState(true);

  const [filters, setFilters] = useState({
    customer_name: "",
    invoice_number: "",
    customer_mobile: "",
  });

  const debouncedUserName = useDebounce(filters.customer_name, 1000);
  const debouncedMobile = useDebounce(filters.customer_mobile, 1000);
  const debouncedInvoiceNumber = useDebounce(filters.invoice_number, 1000);

  const fetchOrders = async (page: number = 1) => {
    let url = `${API_ENDPOINTS.ORDERS_REPRESENTATIVE}?paginate=15&sort=desc&sortBy=created_at&page=${page}&created_at_today=true`;

    if (debouncedUserName) url += `&customer_name=${debouncedUserName}`;
    if (debouncedMobile) url += `&customer_mobile=${debouncedMobile}`;
    if (debouncedInvoiceNumber)
      url += `&invoice_number=${debouncedInvoiceNumber}`;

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
  }, [debouncedUserName, debouncedInvoiceNumber, debouncedMobile]);

  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleDeleteOrder = async (orderId: number) => {
    await callApi("delete", `${API_ENDPOINTS.ORDERS}/${orderId}`);
    await fetchOrders(currentPage);
    toast.success("سفارش با موفقیت حذف شد.");
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">لیست سفارشات نمایندگان</h1>
      <p className="text-gray-500 mb-6">مدیریت سفارشات ثبت شده در سیستم</p>
      <div className="my-4">
        {extraFields?.countByStatus && (
          <StatsContainer cols={3}>
            <StatCard
              value={extraFields?.countByStatus[0]?.qty || 0}
              title={extraFields?.countByStatus[0]?.name || ""}
              icon={<CalendarIcon />}
              showBorder={false}
            />
            <StatCard
              value={extraFields?.countByStatus[1]?.qty || 0}
              title={extraFields?.countByStatus[1]?.name || ""}
              icon={<BackEnterIcon />}
            />
            <StatCard
              value={extraFields?.countByStatus[2]?.qty || 0}
              title={extraFields?.countByStatus[2]?.name || ""}
              icon={<DubleTickIcon />}
            />
          </StatsContainer>
        )}
      </div>
      <div className="bg-white p-4 rounded-lg shadow-md">
        <OrdersFilters
          type="customer-REPRESENTATIVE"
          filters={filters}
          onFilterChange={handleFilterChange}
          isRepresentative={true}
        />
        <OrdersTable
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

export default RepresentativeOrders;
