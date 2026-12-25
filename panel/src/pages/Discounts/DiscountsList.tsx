import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { useSearchParams } from "react-router";
import { Discount } from "../../utils/types/common.types";
import DiscountsFilters from "../../components/discounts/DiscountsFilters";
import DiscountsTable from "../../components/discounts/DiscountsTable";
import useDebounce from "../../hooks/useDebounce";
import { toast } from "react-toastify";

function DiscountsList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, isLoading, callApi } = useApi<Discount>();
  const [initialLoad, setInitialLoad] = useState(true);

  const [filters, setFilters] = useState({
    name: "",
    code: "",
    is_activated: "",
    minDiscount: "",
    maxDiscount: "",
  });

  const debouncedName = useDebounce(filters.name, 1000);
  const debouncedCode = useDebounce(filters.code, 1000);
  const debouncedMinDiscount = useDebounce(filters.minDiscount, 1000);
  const debouncedMaxDiscount = useDebounce(filters.maxDiscount, 1000);

  const fetchDiscounts = async (page: number = 1) => {
    let url = `${API_ENDPOINTS.DISCOUNTS}?paginate=15&page=${page}`;

    if (debouncedName) url += `&name=${debouncedName}`;
    if (debouncedCode) url += `&code=${debouncedCode}`;
    if (filters.is_activated) url += `&is_activated=${filters.is_activated}`;
    if (debouncedMinDiscount)
      url += `&min_discount_value=${debouncedMinDiscount}`;
    if (debouncedMaxDiscount)
      url += `&max_discount_value=${debouncedMaxDiscount}`;

    await callApi("get", url, undefined, true);
    setSearchParams({ page: page.toString() });
  };

  useEffect(() => {
    if (initialLoad) {
      setCurrentPage(1);
      fetchDiscounts(1);
      setInitialLoad(false);
    }
  }, []);

  useEffect(() => {
    if (!initialLoad) {
      fetchDiscounts(currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchDiscounts(1);
    }
  }, [
    debouncedName,
    debouncedCode,
    debouncedMinDiscount,
    debouncedMaxDiscount,
  ]);

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchDiscounts(1);
    }
  }, [filters.is_activated]);
  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleDeleteDiscount = async (discountId: number) => {
    await callApi("delete", API_ENDPOINTS.DISCOUNTS, { discount_id: discountId });
    toast.success("تخفیف با موفقیت حذف شد.")
    await fetchDiscounts(currentPage);
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold mb-2">مدیریت تخفیف‌ها</h1>
          <p className="text-gray-500">لیست تخفیف‌های اعمال شده</p>
        </div>
      </div>

      <DiscountsFilters filters={filters} onFilterChange={handleFilterChange} />

      <DiscountsTable
        discounts={paginatedData?.data || []}
        isLoading={isLoading}
        onDeleteDiscount={handleDeleteDiscount}
      />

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

export default DiscountsList;
