import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { Order } from "../../utils/types/common.types";
import { useSearchParams } from "react-router";
import OrdersTable from "../../components/orders/OrdersTable";
import { toast } from "react-toastify";
import useDebounce from "../../hooks/useDebounce";
import moment from "jalali-moment";
import ReportRepresentativeOrdersFilters from "../../components/orders/ReportRepresentativeOrdersFilters";

function ReportRepresentativeOrders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, isLoading, callApi } = useApi<Order>();
  const [initialLoad, setInitialLoad] = useState(true);

  const p2e = (es: string): string =>
    es.replace(/[۰-۹]/g, (d) =>
      String.fromCharCode("۰۱۲۳۴۵۶۷۸۹".indexOf(d) + 48)
    );

  const [filters, setFilters] = useState({
    customer_name: "",
    customer_mobile: "",
    created_at_from: "",
    created_at_to: "",
  });

  const [tempFilters, setTempFilters] = useState(filters);
  const applyFilters = () => {
    setFilters(tempFilters);
  };
  const handleTempFilterChange = (name: string, value: string) => {
    setTempFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const debouncedUserName = useDebounce(filters.customer_name, 1000);
  const debouncedUserMobile = useDebounce(filters.customer_mobile, 1000);

  const fetchOrders = async (page: number = 1) => {
    let url = `${API_ENDPOINTS.ORDERS_REPRESENTATIVE_FILTER}?paginate=15&sort=desc&sortBy=created_at&page=${page}`;

    if (debouncedUserName) url += `&customer_name=${debouncedUserName}`;
    if (debouncedUserMobile) url += `&customer_mobile=${debouncedUserMobile}`;
    if (filters.created_at_from)
      url += `&created_at_from=${moment(
        p2e(filters.created_at_from),
        "jYYYY/jMM/jDD"
      ).format("YYYY-MM-DD")}`;
    if (filters.created_at_to)
      url += `&created_at_to=${moment(
        p2e(filters.created_at_to),
        "jYYYY/jMM/jDD"
      ).format("YYYY-MM-DD")}`;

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
  }, [debouncedUserName, debouncedUserMobile]);

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchOrders(1);
    }
  }, [filters.created_at_from, filters.created_at_to]);
  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const handleDeleteOrder = async (orderId: number) => {
    await callApi("delete", `${API_ENDPOINTS.ORDERS}/${orderId}`);
    await fetchOrders(currentPage);
    toast.success("سفارش با موفقیت حذف شد.");
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">لیست سفارشات</h1>
      <p className="text-gray-500 mb-6">مدیریت سفارشات ثبت شده در سیستم</p>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <ReportRepresentativeOrdersFilters
          filters={tempFilters}
          onFilterChange={handleTempFilterChange}
          applyFilters={applyFilters}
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

export default ReportRepresentativeOrders;
